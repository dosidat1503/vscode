/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import { JSDOM } from 'jsdom';

const app = express();

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Serve static files (our demo)
app.use(express.static('.'));

// API endpoint to fetch website content
app.get('/api/fetch-website', async (req, res) => {
	try {
		const { url } = req.query;

		if (!url) {
			return res.status(400).json({ error: 'URL parameter is required' });
		}

		console.log(`Fetching content from: ${url}`);

		// Fetch the website content
		const response = await fetch(url, {
			headers: {
				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
				'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
				'Accept-Language': 'en-US,en;q=0.5',
				'Accept-Encoding': 'gzip, deflate, br',
				'Connection': 'keep-alive',
				'Upgrade-Insecure-Requests': '1',
			},
			timeout: 10000
		});

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		const html = await response.text();

		// Parse HTML and extract useful content
		const dom = new JSDOM(html);
		const document = dom.window.document;

		// Extract title
		const title = document.querySelector('title')?.textContent || 'Untitled';

		// Extract main content based on website type
		let mainContent = '';
		let headlines = [];

		const domain = new URL(url).hostname.toLowerCase();

		if (domain.includes('github')) {
			// GitHub specific selectors
			const readme = document.querySelector('.markdown-body');
			mainContent = readme?.textContent?.slice(0, 2000) || '';

			const repoName = document.querySelector('[data-pjax="#repo-content-pjax-container"] h1');
			const repoDesc = document.querySelector('p.f4.my-3');

			headlines = [
				repoName?.textContent?.trim() || 'Repository',
				repoDesc?.textContent?.trim() || 'Project description'
			].filter(Boolean);

		} else if (domain.includes('youtube')) {
			// YouTube specific selectors
			const videoTitle = document.querySelector('#watch-header h1');
			const videoDesc = document.querySelector('#watch-description-text');

			mainContent = videoDesc?.textContent?.slice(0, 1000) || '';
			headlines = [videoTitle?.textContent?.trim()].filter(Boolean);

		} else if (domain.includes('shopee')) {
			// Shopee specific selectors
			const productName = document.querySelector('.product-name, .item-name');
			const productDesc = document.querySelector('.product-description, .item-description');

			mainContent = productDesc?.textContent?.slice(0, 1500) || '';
			headlines = [productName?.textContent?.trim()].filter(Boolean);

		} else if (domain.includes('vnexpress')) {
			// VnExpress specific selectors
			const articles = document.querySelectorAll('.title-news a, .title_news a, h3 a');
			headlines = Array.from(articles)
				.map(a => a.textContent?.trim())
				.filter(text => text && text.length > 10 && text.length < 200)
				.slice(0, 10);

			const articleContent = document.querySelector('.fck_detail, .Normal');
			mainContent = articleContent?.textContent?.slice(0, 2000) || '';

		} else {
			// Generic content extraction
			const contentSelectors = [
				'main',
				'.content',
				'.main-content',
				'.article-content',
				'.post-content',
				'#content',
				'.container',
				'article'
			];

			for (const selector of contentSelectors) {
				const element = document.querySelector(selector);
				if (element) {
					mainContent = element.textContent.slice(0, 2000);
					break;
				}
			}

			// Extract headlines
			headlines = Array.from(document.querySelectorAll('h1, h2, h3, .title, .headline'))
				.map(h => h.textContent.trim())
				.filter(text => text.length > 10 && text.length < 200)
				.slice(0, 10);
		}

		// If no main content found, get all paragraphs
		if (!mainContent) {
			const paragraphs = Array.from(document.querySelectorAll('p'))
				.map(p => p.textContent.trim())
				.filter(text => text.length > 50)
				.slice(0, 5) // First 5 meaningful paragraphs
				.join('\n\n');
			mainContent = paragraphs;
		}		// Clean up the HTML for iframe display
		let cleanHtml = html;

		// Remove scripts for security
		cleanHtml = cleanHtml.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

		// Remove external stylesheets that might break layout
		cleanHtml = cleanHtml.replace(/<link[^>]*rel=["|']stylesheet["|'][^>]*>/gi, '');

		// Add base tag for relative URLs
		const baseUrl = new URL(url).origin;
		cleanHtml = cleanHtml.replace(/<head>/i, `<head><base href="${baseUrl}">`);

		res.json({
			success: true,
			url: url,
			title: title,
			content: mainContent,
			headlines: headlines,
			html: cleanHtml
		});

	} catch (error) {
		console.error('Fetch error:', error);
		res.status(500).json({
			error: 'Failed to fetch website',
			message: error.message
		});
	}
});

const PORT = 3002;
app.listen(PORT, () => {
	console.log(`Content Fetcher Server running on http://localhost:${PORT}`);
	console.log(`API endpoint: /api/fetch-website?url=https://vnexpress.net`);
	console.log(`Test: http://localhost:${PORT}/api/fetch-website?url=https://vnexpress.net`);
});
