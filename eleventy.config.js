// Eleventy 3.x config. 
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import markdownItFootnote from "markdown-it-footnote"; // NEW

export default function (eleventyConfig) {

  // Copy these folders into _site/ exactly as they are.
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/llms.txt");

  // Trigger rebuilds when these change.
  eleventyConfig.addWatchTarget("src/css/");
  eleventyConfig.addWatchTarget("src/images/");

  // NEW: Enable footnotes in Markdown
  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItFootnote));

  // ⚡ THE NEW PLUGIN CONFIGURATION
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    // Output modern formats first, with a JPEG fallback
    formats: ["avif", "webp", "jpeg"],
    
    // ADDED 1920 TO MATCH YOUR SOURCE IMAGE WIDTH
    widths: [300, 600, 900, 1200, 1600, 1920, 2000, 2400, 3000],
    
    // Increase compression quality to keep images crisp and professional
    jpegOptions: { quality: 90 },
    webpOptions: { quality: 90 },
    avifOptions: { quality: 85 },
    
    // Global attributes for the generated <img> tags
    htmlOptions: {
      imgAttributes: {
        loading: "lazy",
        decoding: "async",
      },
    },

    // For the /test/ server: physical files go to _site/img/,
    // and the generated HTML points to /test/img/
    outputDir: "./_site/img/",
    urlPath: "/test/img/",
  });

  // Expose dev server on local Wi-Fi so both desks can preview live.
  eleventyConfig.setServerOptions({
    showAllHosts: true,
  });

  // Return the directories Eleventy should use.
  return {
    dir: {
      input: "src",          
      includes: "_includes", 
      output: "_site",       
    },
  };
}