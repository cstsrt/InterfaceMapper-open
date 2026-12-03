# InterfaceMapper

Map fields between interface definitions visually, annotate transformations, and export the result for documentation. InterfaceMapper runs in a browser and supports OpenAPI, AsyncAPI, Avro, SQL DDL, FIX 4.4 dictionaries, and SWIFT MX / ISO 20022 XML or XSD inputs.

The same fictional Avro mapping before and after **Minimize Crossings**:

| Before | After |
| --- | --- |
| ![Crossed mapping connections](docs/mapping-before.jpg) | ![Mapping after minimizing crossings](docs/mapping-after.jpg) |

## Try it

Clone or download this repository, then open `index.html` in a modern browser. Alternatively, serve the directory locally:

```sh
python3 -m http.server 8080
```

Visit [http://localhost:8080](http://localhost:8080). No build step is needed.

1. Load `examples/order-placed.avsc` as the source and `examples/fulfillment-request.avsc` as the destination. These schemas are fictional.
2. Select the record on each side. Use **Auto-match Names** to connect matching fields, or connect fields manually.
3. Use **Minimize Crossings** to rearrange the fields, then review the mappings and the required destination field that remains unmapped. Add notes as needed, then export the mapping or save a bundle.

## What it does

- Map fields across supported formats, including many-to-many relationships.
- Match fields by name, arrange connections, and highlight unmapped required destination fields.
- Add mapping notes and enum mapping tables.
- Export for Confluence, save and reload mappings or bundles, and review drift when reloading a mapping.
- Generate a portable single-file HTML version; the in-app generator requires a local web server when using the split application.

Mapping suggestions are a starting point: review the semantics and transformations before relying on them.

## Browser and network

The app processes selected files in the browser. Its page attempts to load Google Fonts and the js-yaml library from external providers, falling back to a bundled YAML parser if the library cannot be loaded. The fallback supports a subset of YAML, so behavior can differ for more complex documents. The portable HTML feature fetches the app's local files when built from the UI. Check your organization's policies before using sensitive specifications.

## Docker

```sh
docker build -t interfacemapper .
docker run --rm -p 8080:80 interfacemapper
```

Then visit [http://localhost:8080](http://localhost:8080). Alternatively, run `docker compose up --build`.

## Snapshot Formats

- Mapping: `.imapmap.json`
- Bundle: `.imapbundle.json`

## Parsing Notes

OpenAPI:

- Endpoint extraction from `paths` + HTTP methods
- Request/response schema extraction with JSON media preference (`application/json`, then `*json*`, then first media type)
- Request/response headers are included when schema is available
- `$ref`, `allOf`, `oneOf`, and `anyOf` are normalized for mapping

AsyncAPI:

- Messages extracted from operations/channels/components
- Payload and header schemas are flattened for mapping

Avro:

- Accepts `.avsc` and JSON/YAML Avro schema documents
- Named types are resolved and converted to JSON Schema for flattening

FIX 4.4:

- Accepts FIX dictionary XML (`.xml`) with `<messages>`, `<components>`, and `<fields>`
- Lets you select a FIX message and maps its resolved fields (including component/group expansion)
- FIX repeating groups are represented as arrays in the field tree

SWIFT MX / ISO 20022:

- Accepts ISO 20022 XML instance files and XSD schema files
- Extracts selectable messages from the XML/XSD and converts them into the mapper's internal schema model
- Combined files can expose multiple selectable message parts, such as `AppHdr` plus a business message `Document`
- Repeating elements are represented as arrays in the field tree

SQL DDL:

- Extracts schema from `CREATE TABLE` statements (or JSON/YAML with `tables`)
- Uses column type/required/default metadata for mapping context

## License

[MIT](LICENSE)
