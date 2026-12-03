FROM nginx:1.27-alpine

COPY index.html /usr/share/nginx/html/index.html
COPY interfaceMapper.html /usr/share/nginx/html/interfaceMapper.html
COPY interfaceMapper.js /usr/share/nginx/html/interfaceMapper.js
COPY styles.css /usr/share/nginx/html/styles.css
COPY yaml-local-parser.js /usr/share/nginx/html/yaml-local-parser.js
COPY favicon.ico /usr/share/nginx/html/favicon.ico
COPY favicon.svg /usr/share/nginx/html/favicon.svg
COPY favicon-32.png /usr/share/nginx/html/favicon-32.png

EXPOSE 80
