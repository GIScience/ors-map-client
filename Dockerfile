# Multistage build
# 1. Stage: Build the app
FROM node:24-alpine AS build-stage
WORKDIR /opt/client/

# System deps and app setup:
RUN apk --no-cache add 'build-base>=0.5' 'git>=2.38' \
    && npm install -g 'pnpm@^12'

# Add diretories with necessary config files
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json /opt/client/

# The Cypress binary is only needed for tests
ENV CYPRESS_INSTALL_BINARY=0
RUN pnpm install --frozen-lockfile

COPY build /opt/client/build
COPY src /opt/client/src
COPY config /opt/client/config
COPY .eslintignore pnpm-lock.yaml cypress.config.js .babelrc .eslintrc.js dev.html package.json .postcssrc.js /opt/client/

RUN pnpm build

# 2. Stage: Start server with needed files only
FROM nginx:stable-alpine AS production-stage

RUN apk add --no-cache 'openssl>=3.0' 'bash>=5.1'  \
    && rm -rf /usr/share/nginx/html/*

COPY --from=build-stage /opt/client/static /usr/share/nginx/html/static
COPY --from=build-stage /opt/client/index.html /usr/share/nginx/html/
COPY templates/nginx.ors-map-client.conf.nginx /etc/nginx/conf.d/default.conf

CMD ["nginx", "-g", "daemon off;"]
