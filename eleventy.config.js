// Eleventy 3.x config. 
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import markdownItFootnote from "markdown-it-footnote"; // NEW

export default function (eleventyConfig) {

  // Copy these folders into _site/ exactly as they are.
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/llms.txt");
  eleventyConfig.addPassthroughCopy("src/robots.txt");
  eleventyConfig.addPassthroughCopy("src/og-image.jpg");

  // Trigger rebuilds when these change.
  eleventyConfig.addWatchTarget("src/css/");
  eleventyConfig.addWatchTarget("src/images/");

  // NEW: Enable footnotes in Markdown
  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItFootnote));

  // NEW: Per-language footnote numbering — each `.lang-content` block
  // gets its own docId so footnote IDs are unique across languages
  // (fr: 1,2 … en: 1,2) instead of colliding as duplicate `fn1`.
  eleventyConfig.amendLibrary("md", (md) => {
    const originalRender = md.render.bind(md);
    const LANG_BLOCK_RE =
      /<div(\s+[^>]*\bclass=["'][^"']*\blang-content\b[^"']*["'][^>]*)>([\s\S]*?)^<\/div>/gm;

    md.render = (src, env = {}) => {
      if (!/<div\s+[^>]*\blang-content\b[^>]*>/i.test(src)) {
        return originalRender(src, env);
      }

      const pagePrefix = env?.page?.fileSlug ? `${env.page.fileSlug}-` : "";

      return src.replace(LANG_BLOCK_RE, (fullMatch, attrs, inner) => {
        const langMatch = attrs.match(/\blang=["']([^"']+)["']/i);
        const lang = langMatch ? langMatch[1] : "text";
        const rendered = originalRender(inner.trim(), {
          ...env,
          docId: `${pagePrefix}${lang}`,
        });
        return `<div${attrs}>\n${rendered}\n</div>`;
      });
    };
  });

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
    urlPath: "/img/",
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