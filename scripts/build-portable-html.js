#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = {
    out: "interfaceMapper-portable.html",
    bundle: "",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--out" || token === "-o") {
      args.out = argv[index + 1] || args.out;
      index += 1;
      continue;
    }

    if (token === "--bundle" || token === "-b") {
      args.bundle = argv[index + 1] || "";
      index += 1;
      continue;
    }

    if (token === "--help" || token === "-h") {
      printHelp();
      process.exit(0);
    }
  }

  return args;
}

function printHelp() {
  process.stdout.write(
    [
      "Build a single-file Interface Mapper HTML with optional preloaded bundle.",
      "",
      "Usage:",
      "  node scripts/build-portable-html.js --bundle <bundle.imapbundle.json> --out <portable.html>",
      "",
      "Options:",
      "  -b, --bundle   Path to an exported bundle file (optional).",
      "  -o, --out      Output HTML file path (default: interfaceMapper-portable.html).",
      "  -h, --help     Show this help.",
      "",
    ].join("\n"),
  );
}

function readRequired(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing required file: ${filePath}`);
  }

  return fs.readFileSync(filePath, "utf8");
}

function escapeScriptText(text) {
  return String(text || "").replace(/<\/script/gi, "<\\/script");
}

function removeBootstrapLoader(indexHtml) {
  const pattern = /<script>\s*\(function bootstrapApp\(\)[\s\S]*?<\/script>\s*/m;
  return indexHtml.replace(pattern, "");
}

function inlineStyles(indexHtml, cssText) {
  const linkPattern = /<link\s+rel="stylesheet"\s+href="\.\/styles\.css"\s*\/?>/m;
  return indexHtml.replace(linkPattern, `<style>\n${cssText}\n    </style>`);
}

function injectRuntime(html, preloadedBundle, parserJs, appJs) {
  const bundleLiteral = JSON.stringify(preloadedBundle);
  const runtime = [
    "    <script>",
    `      window.__IMAP_PRELOADED_BUNDLE = ${escapeScriptText(bundleLiteral)};`,
    "      window.__IMAP_IS_PORTABLE_RUNTIME = true;",
    "    </script>",
    "    <script>",
    escapeScriptText(parserJs),
    "    </script>",
    "    <script>",
    escapeScriptText(appJs),
    "    </script>",
  ].join("\n");

  return html.replace("</body>", `${runtime}\n  </body>`);
}

function loadBundle(bundleArg, workspaceRoot) {
  if (!bundleArg) {
    return null;
  }

  const bundlePath = path.isAbsolute(bundleArg) ? bundleArg : path.resolve(workspaceRoot, bundleArg);
  const raw = readRequired(bundlePath);

  let parsed;

  try {
    parsed = JSON.parse(raw);
  } catch (_error) {
    throw new Error(`Bundle file is not valid JSON: ${bundlePath}`);
  }

  if (!parsed || parsed.format !== "interfaceMapper-bundle" || parsed.version !== 1) {
    throw new Error(`Unsupported bundle format in: ${bundlePath}`);
  }

  return parsed;
}

function main() {
  const workspaceRoot = path.resolve(__dirname, "..");
  const args = parseArgs(process.argv.slice(2));
  const outPath = path.isAbsolute(args.out) ? args.out : path.resolve(workspaceRoot, args.out);
  const preloadedBundle = loadBundle(args.bundle, workspaceRoot);

  const indexPath = path.join(workspaceRoot, "interfaceMapper.html");
  const stylesPath = path.join(workspaceRoot, "styles.css");
  const parserPath = path.join(workspaceRoot, "yaml-local-parser.js");
  const appPath = path.join(workspaceRoot, "interfaceMapper.js");

  const indexHtml = readRequired(indexPath);
  const cssText = readRequired(stylesPath);
  const parserJs = readRequired(parserPath);
  const appJs = readRequired(appPath);

  const withoutBootstrap = removeBootstrapLoader(indexHtml);

  if (withoutBootstrap === indexHtml) {
    throw new Error("Could not find bootstrap loader script in interfaceMapper.html.");
  }

  const inlinedCssHtml = inlineStyles(withoutBootstrap, cssText);

  if (inlinedCssHtml === withoutBootstrap) {
    throw new Error("Could not find styles.css link tag in index.html.");
  }

  const outputHtml = injectRuntime(inlinedCssHtml, preloadedBundle, parserJs, appJs);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, outputHtml, "utf8");

  const bundleLabel = preloadedBundle ? "with embedded bundle" : "without embedded bundle";
  process.stdout.write(`Portable HTML created: ${outPath} (${bundleLabel}).\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`Error: ${error.message}\n`);
  process.exit(1);
}
