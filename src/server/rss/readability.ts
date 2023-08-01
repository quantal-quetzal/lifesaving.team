import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";

// Function to download the HTML content from the URL
export async function downloadHTML(url: string) {
  try {
    const response = await fetch(url);
    return response.text();
  } catch (error) {
    console.error("Error downloading HTML:", error);
    throw error;
  }
}

// Function to extract the article using Readability
export function extractArticle(html: string) {
  const dom = new JSDOM(html);
  const reader = new Readability(dom.window.document);
  const article = reader.parse();
  return article;
}
