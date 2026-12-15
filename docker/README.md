# Local Zabbix 7.0 verification stack

Optional docker-compose used to install and exercise the frontend module against official Zabbix 7.0 images.

```bash
npm run package:module
mkdir -p dist/zbxwizz-module-staging
rm -rf dist/zbxwizz-module-staging/zbxwizz
cp -a dist/zbxwizz-module-$(cat VERSION)/. dist/zbxwizz-module-staging/zbxwizz/
cd docker && docker compose up -d
```

Open http://127.0.0.1:8080/ — login `Admin` / `zabbix`, then **Administration → General → Modules → Scan directory → Enable ZbxWizz**.

This compose file uses `network_mode: host` so the web/server containers can reach Postgres on this VM when Docker bridge FORWARD rules drop inter-container traffic.
