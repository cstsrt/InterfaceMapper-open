/* Lightweight YAML fallback parser for environments without external CDN access.
 * Supports the OpenAPI-oriented subset used by this app:
 * - mappings, sequences, nesting by indentation
 * - quoted/unquoted scalars, booleans, null, numbers
 * - flow collections [a, b] and {k: v}
 * - block scalars (|, >) with basic chomping
 */
(function bootstrapLocalYamlParser() {
  if (typeof window === "undefined") {
    return;
  }

  if (window.jsyaml && typeof window.jsyaml.load === "function") {
    return;
  }

  function createError(message, lineNumber) {
    const suffix = Number.isFinite(lineNumber) ? ` (line ${lineNumber})` : "";
    return new Error(`YAML parse error${suffix}: ${message}`);
  }

  function countLeadingSpaces(line, lineNumber) {
    let index = 0;

    while (index < line.length) {
      const ch = line[index];

      if (ch === " ") {
        index += 1;
        continue;
      }

      if (ch === "\t") {
        throw createError("tabs are not supported for indentation", lineNumber);
      }

      break;
    }

    return index;
  }

  function stripInlineComment(line) {
    let inSingle = false;
    let inDouble = false;
    let escaped = false;
    let squareDepth = 0;
    let curlyDepth = 0;

    for (let index = 0; index < line.length; index += 1) {
      const ch = line[index];

      if (inSingle) {
        if (ch === "'" && line[index + 1] === "'") {
          index += 1;
          continue;
        }

        if (ch === "'") {
          inSingle = false;
        }

        continue;
      }

      if (inDouble) {
        if (escaped) {
          escaped = false;
          continue;
        }

        if (ch === "\\") {
          escaped = true;
          continue;
        }

        if (ch === "\"") {
          inDouble = false;
        }

        continue;
      }

      if (ch === "'") {
        inSingle = true;
        continue;
      }

      if (ch === "\"") {
        inDouble = true;
        continue;
      }

      if (ch === "[") {
        squareDepth += 1;
        continue;
      }

      if (ch === "]") {
        squareDepth = Math.max(0, squareDepth - 1);
        continue;
      }

      if (ch === "{") {
        curlyDepth += 1;
        continue;
      }

      if (ch === "}") {
        curlyDepth = Math.max(0, curlyDepth - 1);
        continue;
      }

      if (ch === "#" && squareDepth === 0 && curlyDepth === 0) {
        const previous = line[index - 1] || "";

        if (index === 0 || /\s/.test(previous)) {
          return line.slice(0, index);
        }
      }
    }

    return line;
  }

  function splitTopLevel(text, separator) {
    const parts = [];
    let buffer = "";
    let inSingle = false;
    let inDouble = false;
    let escaped = false;
    let squareDepth = 0;
    let curlyDepth = 0;

    for (let index = 0; index < text.length; index += 1) {
      const ch = text[index];

      if (inSingle) {
        buffer += ch;

        if (ch === "'" && text[index + 1] === "'") {
          buffer += text[index + 1];
          index += 1;
          continue;
        }

        if (ch === "'") {
          inSingle = false;
        }

        continue;
      }

      if (inDouble) {
        buffer += ch;

        if (escaped) {
          escaped = false;
          continue;
        }

        if (ch === "\\") {
          escaped = true;
          continue;
        }

        if (ch === "\"") {
          inDouble = false;
        }

        continue;
      }

      if (ch === "'") {
        inSingle = true;
        buffer += ch;
        continue;
      }

      if (ch === "\"") {
        inDouble = true;
        buffer += ch;
        continue;
      }

      if (ch === "[") {
        squareDepth += 1;
        buffer += ch;
        continue;
      }

      if (ch === "]") {
        squareDepth = Math.max(0, squareDepth - 1);
        buffer += ch;
        continue;
      }

      if (ch === "{") {
        curlyDepth += 1;
        buffer += ch;
        continue;
      }

      if (ch === "}") {
        curlyDepth = Math.max(0, curlyDepth - 1);
        buffer += ch;
        continue;
      }

      if (ch === separator && squareDepth === 0 && curlyDepth === 0) {
        parts.push(buffer);
        buffer = "";
        continue;
      }

      buffer += ch;
    }

    parts.push(buffer);
    return parts;
  }

  function splitKeyValue(text, lineNumber) {
    let inSingle = false;
    let inDouble = false;
    let escaped = false;
    let squareDepth = 0;
    let curlyDepth = 0;

    for (let index = 0; index < text.length; index += 1) {
      const ch = text[index];

      if (inSingle) {
        if (ch === "'" && text[index + 1] === "'") {
          index += 1;
          continue;
        }

        if (ch === "'") {
          inSingle = false;
        }

        continue;
      }

      if (inDouble) {
        if (escaped) {
          escaped = false;
          continue;
        }

        if (ch === "\\") {
          escaped = true;
          continue;
        }

        if (ch === "\"") {
          inDouble = false;
        }

        continue;
      }

      if (ch === "'") {
        inSingle = true;
        continue;
      }

      if (ch === "\"") {
        inDouble = true;
        continue;
      }

      if (ch === "[") {
        squareDepth += 1;
        continue;
      }

      if (ch === "]") {
        squareDepth = Math.max(0, squareDepth - 1);
        continue;
      }

      if (ch === "{") {
        curlyDepth += 1;
        continue;
      }

      if (ch === "}") {
        curlyDepth = Math.max(0, curlyDepth - 1);
        continue;
      }

      if (ch === ":" && squareDepth === 0 && curlyDepth === 0) {
        const next = text[index + 1];

        if (next !== undefined && !/\s/.test(next)) {
          continue;
        }

        return {
          key: text.slice(0, index),
          value: text.slice(index + 1),
        };
      }
    }

    throw createError("invalid mapping entry; expected ':'", lineNumber);
  }

  function parseDoubleQuoted(text, lineNumber) {
    try {
      return JSON.parse(text);
    } catch (_error) {
      throw createError("invalid double-quoted scalar", lineNumber);
    }
  }

  function parseSingleQuoted(text, lineNumber) {
    if (!text.endsWith("'")) {
      throw createError("invalid single-quoted scalar", lineNumber);
    }

    return text.slice(1, -1).replace(/''/g, "'");
  }

  function parseFlowSequence(text, lineNumber, parseInlineValue) {
    const inner = text.slice(1, -1).trim();

    if (!inner) {
      return [];
    }

    return splitTopLevel(inner, ",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .map((item) => parseInlineValue(item, lineNumber));
  }

  function parseFlowMapping(text, lineNumber, parseInlineValue) {
    const inner = text.slice(1, -1).trim();
    const result = {};

    if (!inner) {
      return result;
    }

    const entries = splitTopLevel(inner, ",");

    for (const entry of entries) {
      const normalized = entry.trim();

      if (!normalized) {
        continue;
      }

      const pair = splitKeyValue(normalized, lineNumber);
      const keyToken = pair.key.trim();
      const valueToken = pair.value.trim();
      const parsedKey = parseInlineValue(keyToken, lineNumber);
      const key = typeof parsedKey === "string" ? parsedKey : String(parsedKey);
      result[key] = parseInlineValue(valueToken, lineNumber);
    }

    return result;
  }

  function parseInlineScalar(token, lineNumber, parseInlineValue) {
    if (token.startsWith("\"")) {
      return parseDoubleQuoted(token, lineNumber);
    }

    if (token.startsWith("'")) {
      return parseSingleQuoted(token, lineNumber);
    }

    if (token.startsWith("[") && token.endsWith("]")) {
      return parseFlowSequence(token, lineNumber, parseInlineValue);
    }

    if (token.startsWith("{") && token.endsWith("}")) {
      return parseFlowMapping(token, lineNumber, parseInlineValue);
    }

    if (/^(null|Null|NULL|~)$/.test(token)) {
      return null;
    }

    if (/^(true|True|TRUE|yes|Yes|YES)$/.test(token)) {
      return true;
    }

    if (/^(false|False|FALSE|no|No|NO)$/.test(token)) {
      return false;
    }

    if (/^[-+]?\d[\d_]*$/.test(token)) {
      return Number(token.replace(/_/g, ""));
    }

    if (/^[-+]?(?:\d[\d_]*\.\d[\d_]*|\d[\d_]*|\.\d[\d_]*)(?:[eE][-+]?\d+)?$/.test(token)) {
      return Number(token.replace(/_/g, ""));
    }

    return token;
  }

  function foldBlockScalar(lines) {
    if (!lines.length) {
      return "";
    }

    let output = lines[0];

    for (let index = 1; index < lines.length; index += 1) {
      const previous = lines[index - 1];
      const current = lines[index];

      if (current === "") {
        output += "\n";
      } else if (previous === "") {
        output += current;
      } else {
        output += ` ${current}`;
      }
    }

    return output;
  }

  function parseYaml(source) {
    const input = String(source || "").replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "");
    const lines = input.split("\n");
    const state = { lines, index: 0 };

    function peekMeaningful(startIndex = state.index) {
      let cursor = startIndex;

      while (cursor < lines.length) {
        const raw = lines[cursor];
        const normalized = stripInlineComment(raw).replace(/\s+$/, "");

        if (!normalized.trim()) {
          cursor += 1;
          continue;
        }

        const lineNumber = cursor + 1;
        const indent = countLeadingSpaces(normalized, lineNumber);

        return {
          index: cursor,
          lineNumber,
          indent,
          content: normalized.slice(indent),
        };
      }

      return null;
    }

    function isBlockScalarHeader(token) {
      return /^([|>])([+-])?$/.test(token);
    }

    function parseBlockScalar(parentIndent, headerToken) {
      const style = headerToken[0];
      const chompMode = headerToken.includes("-") ? "strip" : headerToken.includes("+") ? "keep" : "clip";
      const collected = [];
      let minimalIndent = Infinity;
      let cursor = state.index;

      while (cursor < lines.length) {
        const raw = lines[cursor].replace(/\r/g, "");

        if (!raw.trim()) {
          collected.push({ blank: true, text: "" });
          cursor += 1;
          continue;
        }

        const indent = countLeadingSpaces(raw, cursor + 1);

        if (indent <= parentIndent) {
          break;
        }

        minimalIndent = Math.min(minimalIndent, indent);
        collected.push({ blank: false, text: raw, indent });
        cursor += 1;
      }

      state.index = cursor;

      if (minimalIndent === Infinity) {
        return "";
      }

      const normalizedLines = collected.map((entry) => {
        if (entry.blank) {
          return "";
        }

        return entry.text.slice(minimalIndent);
      });

      let value = style === ">" ? foldBlockScalar(normalizedLines) : normalizedLines.join("\n");

      if (chompMode === "strip") {
        value = value.replace(/\n+$/g, "");
      } else if (chompMode === "clip") {
        value = value.replace(/\n*$/g, "\n");
      }

      return value;
    }

    function parseInlineValue(token, lineNumber) {
      return parseInlineScalar(token.trim(), lineNumber, parseInlineValue);
    }

    function parseBlock(expectedIndent) {
      const entry = peekMeaningful();

      if (!entry || entry.indent < expectedIndent) {
        return undefined;
      }

      if (entry.indent === expectedIndent && entry.content.startsWith("- ")) {
        return parseSequence(expectedIndent);
      }

      return parseMapping(expectedIndent);
    }

    function parseMapping(expectedIndent) {
      const result = {};

      while (true) {
        const entry = peekMeaningful();

        if (!entry || entry.indent < expectedIndent || entry.indent > expectedIndent || entry.content.startsWith("- ")) {
          break;
        }

        state.index = entry.index + 1;
        const pair = splitKeyValue(entry.content, entry.lineNumber);
        const keyToken = pair.key.trim();
        const valueToken = pair.value.trim();
        const parsedKey = parseInlineValue(keyToken, entry.lineNumber);
        const key = typeof parsedKey === "string" ? parsedKey : String(parsedKey);

        if (isBlockScalarHeader(valueToken)) {
          result[key] = parseBlockScalar(expectedIndent, valueToken);
          continue;
        }

        if (valueToken) {
          result[key] = parseInlineValue(valueToken, entry.lineNumber);
          continue;
        }

        const child = peekMeaningful();
        result[key] = child && child.indent > expectedIndent ? parseBlock(child.indent) : null;
      }

      return result;
    }

    function parseSequence(expectedIndent) {
      const result = [];

      while (true) {
        const entry = peekMeaningful();

        if (!entry || entry.indent < expectedIndent || entry.indent > expectedIndent || !entry.content.startsWith("- ")) {
          break;
        }

        state.index = entry.index + 1;
        const token = entry.content.slice(2).trim();

        if (!token) {
          const child = peekMeaningful();
          result.push(child && child.indent > expectedIndent ? parseBlock(child.indent) : null);
          continue;
        }

        if (isBlockScalarHeader(token)) {
          result.push(parseBlockScalar(expectedIndent, token));
          continue;
        }

        let item;

        try {
          const pair = splitKeyValue(token, entry.lineNumber);
          const itemKeyToken = pair.key.trim();
          const itemValueToken = pair.value.trim();
          const parsedKey = parseInlineValue(itemKeyToken, entry.lineNumber);
          const itemKey = typeof parsedKey === "string" ? parsedKey : String(parsedKey);
          item = {};

          if (isBlockScalarHeader(itemValueToken)) {
            item[itemKey] = parseBlockScalar(expectedIndent, itemValueToken);
          } else if (itemValueToken) {
            item[itemKey] = parseInlineValue(itemValueToken, entry.lineNumber);
          } else {
            const child = peekMeaningful();
            item[itemKey] = child && child.indent > expectedIndent ? parseBlock(child.indent) : null;
          }

          const continuation = peekMeaningful();

          if (continuation && continuation.indent > expectedIndent) {
            const continuationNode = parseBlock(continuation.indent);

            if (continuationNode && typeof continuationNode === "object" && !Array.isArray(continuationNode)) {
              Object.assign(item, continuationNode);
            }
          }
        } catch (_mappingError) {
          item = parseInlineValue(token, entry.lineNumber);
        }

        result.push(item);
      }

      return result;
    }

    const first = peekMeaningful();

    if (!first) {
      return {};
    }

    return parseBlock(first.indent);
  }

  window.jsyaml = window.jsyaml || {};
  window.jsyaml.load = parseYaml;
})();
