import { FirecrawlClient } from "@mendable/firecrawl-js";
import * as fs from "fs";
import * as path from "path";

async function scrapeBuildLoop() {
  const apiKey = process.env.FIRECRAWL_API_KEY;

  if (!apiKey) {
    console.error("Error: FIRECRAWL_API_KEY environment variable is required");
    console.error("Set it with: export FIRECRAWL_API_KEY=your_api_key");
    process.exit(1);
  }

  const firecrawl = new FirecrawlClient({ apiKey });

  console.log("Starting to crawl https://build-loop.ai/...\n");

  try {
    // Crawl the entire site and wait for completion
    const crawlResult = await firecrawl.crawl("https://build-loop.ai/", {
      limit: 20, // Limit to 20 pages
      scrapeOptions: {
        formats: ["markdown", "html"],
      },
    });

    console.log(`Successfully crawled. Status: ${crawlResult.status}\n`);
    console.log(`Pages crawled: ${crawlResult.data?.length || 0}\n`);

    // Create output directory
    const outputDir = path.join(process.cwd(), "scraped-data");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Save the full crawl data
    fs.writeFileSync(
      path.join(outputDir, "buildloop-crawl.json"),
      JSON.stringify(crawlResult, null, 2)
    );

    // Create a design summary document
    let designSummary = "# Build Loop AI - Design Analysis\n\n";
    designSummary += `Crawled on: ${new Date().toISOString()}\n\n`;

    if (crawlResult.data) {
      for (const page of crawlResult.data) {
        const url = page.metadata?.sourceURL || page.metadata?.url || "Unknown URL";
        designSummary += `## Page: ${url}\n\n`;

        if (page.metadata?.title) {
          designSummary += `**Title:** ${page.metadata.title}\n\n`;
        }

        if (page.metadata?.description) {
          designSummary += `**Description:** ${page.metadata.description}\n\n`;
        }

        if (page.markdown) {
          designSummary += "### Content:\n\n";
          designSummary += page.markdown + "\n\n";
        }

        designSummary += "---\n\n";
      }
    }

    fs.writeFileSync(
      path.join(outputDir, "buildloop-design.md"),
      designSummary
    );

    console.log("Output saved to:");
    console.log(`  - ${path.join(outputDir, "buildloop-crawl.json")} (raw data)`);
    console.log(`  - ${path.join(outputDir, "buildloop-design.md")} (design summary)`);

  } catch (error) {
    console.error("Error during crawl:", error);
    process.exit(1);
  }
}

scrapeBuildLoop();
