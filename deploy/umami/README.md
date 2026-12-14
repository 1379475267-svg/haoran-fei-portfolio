# 自建 Umami 访问统计

统计后台：https://stats.fhrzz.me 。网站只在正式域名 fhrzz.me 上计数，本地预览不计，开了"请勿追踪"的浏览器也不计。

## 一、准备（阿里云控制台）

1. 域名解析里加一条 A 记录：`stats` → 服务器公网 IP。
2. 给 `stats.fhrzz.me` 申请一张 SSL 证书（阿里云免费证书即可），下载 Nginx 格式，放到服务器 `/etc/nginx/ssl/`，文件名和 `nginx-stats.fhrzz.me.conf` 里的两行对上。
3. 确认服务器内存够用：`free -h`，Umami 加数据库大约占 500 MB。
4. 确认 3100 端口没被占：`ss -ltnp | grep 3100` 没有输出即可。

## 二、启动 Umami（服务器上）

```bash
# 没装 Docker 的话先装（阿里云文档里有 Docker CE 的安装步骤）
sudo mkdir -p /opt/umami && cd /opt/umami
# 把本目录的 docker-compose.yml 和 .env.example 传到 /opt/umami
cp .env.example .env
sed -i "s/^APP_SECRET=.*/APP_SECRET=$(openssl rand -hex 32)/" .env
sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 24)/" .env
sudo docker compose up -d
sudo docker compose ps        # 两个容器都是 running / healthy 就好
curl -sI http://127.0.0.1:3100 | head -1
```

服务器在大陆时，拉镜像可能很慢或失败。可以在阿里云"容器镜像服务 → 镜像加速器"里拿到加速地址，写进 `/etc/docker/daemon.json` 的 `registry-mirrors`，再 `sudo systemctl restart docker`。

## 三、接上 Nginx

```bash
sudo cp nginx-stats.fhrzz.me.conf /etc/nginx/conf.d/
sudo nginx -t && sudo systemctl reload nginx
```

## 四、在后台建站

1. 打开 https://stats.fhrzz.me ，用 `admin` / `umami` 登录，按提示立刻改成你自己的密码。
2. 设置 → 网站 → 添加网站：名称 fhrzz.me，域名 fhrzz.me。
3. 复制它给出的 Website ID，填进 `src/analytics.ts` 的 `WEBSITE_ID`（或构建时设 `VITE_UMAMI_WEBSITE_ID`），重新构建并发布网站。

## 不统计自己

在自己常用的浏览器里打开 fhrzz.me，按 F12 打开控制台，执行：

```js
localStorage.setItem("umami.disabled", "1")
```

## 备份与升级

```bash
cd /opt/umami
sudo docker compose exec db pg_dump -U umami umami > umami-$(date +%F).sql   # 备份
sudo docker compose pull && sudo docker compose up -d                       # 升级
```
