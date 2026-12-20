# Перенос сайта на VPS DigitalOcean

Схема: один маленький сервер. Caddy принимает HTTPS (сертификаты выпускает и продлевает сам),
Node-приложение работает за ним под systemd и поднимается само после сбоя или перезагрузки.
Данные сайта лежат вне папки кода, в `/var/lib/mbf`.

## 1. Что заказать

| Параметр | Значение |
|---|---|
| Продукт | **Droplet** (не App Platform, не Managed DB, не Load Balancer) |
| Образ | **Ubuntu 24.04 LTS** (поддержка до 2029) |
| План | Basic → Regular (SSD) → **1 GB RAM / 1 vCPU / 25 GB SSD** (около $6/мес) |
| Регион | **Frankfurt (FRA1)**, ближайший к Молдове |
| Вход | **SSH-ключ**, не пароль |
| Backups | **Включить** (недельные, около +20% к цене) |
| Остальное | Ничего не включать: ни Monitoring-платных опций, ни IPv6 не обязательно |

Почему 1 GB, а не самый дешёвый на 512 MB: на сервере один раз собирается фронтенд (`vite build`), и 512 MB
впритык. Разница в цене небольшая.

**Итого за год:** около $6 × 12 + бэкапы ≈ **$85–90**. Цены у DigitalOcean меняются, сверьте их на странице
создания Droplet.

### Оплата «на год и забыть»

- Годового тарифа у DigitalOcean нет: счёт выставляется помесячно за фактическое использование.
- Можно **пополнить баланс заранее** (Billing → Make a Payment) на год вперёд, и счета будут списываться с него.
  Проверьте в Billing, доступно ли пополнение вашим способом оплаты (карта, PayPal).
- **Оставьте привязанную карту** даже при предоплате. Если баланс закончится, а карты нет, Droplet
  отключат, а потом удалят.
- Домен `moldovabadminton.md` оплачивается **отдельно** у регистратора. Поставьте себе напоминание о дате
  продления.

## 2. Подготовка на своём компьютере

Ключ для входа (если ещё нет):

```bash
ssh-keygen -t ed25519 -C "mbf-server"
cat ~/.ssh/id_ed25519.pub     # вставить в DigitalOcean при создании Droplet
```

Заберите данные с **текущего хостинга** (там настоящий сайт, а не ваша локальная копия):

- `data/site.json`
- папку `data/uploads/` целиком

Через Plesk (File Manager) или SFTP. Положите их в отдельную папку на своём компьютере, например `~/mbf-data/`.

## 3. Настройка сервера

Зайдите: `ssh root@IP_СЕРВЕРА`. Дальше всё выполняется на сервере.

```bash
# обновления и нужные пакеты
apt update && apt -y upgrade
apt -y install ufw git unattended-upgrades

# файрвол: только SSH и веб
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# своп на случай нехватки памяти при сборке
fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# автоматические обновления безопасности с ночной перезагрузкой, если она нужна
cat > /etc/apt/apt.conf.d/52reboot <<'EOF'
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "04:00";
EOF
```

### Node.js (24 LTS)

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
apt -y install nodejs
node -v
```

Node 22 перестанет поддерживаться в апреле 2027, поэтому ставьте 24. Сайт не тестировался на 24, поэтому ниже
есть шаг `npm test`.

### Caddy (HTTPS)

```bash
apt -y install debian-keyring debian-archive-keyring apt-transport-https curl gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
apt update && apt -y install caddy
```

### Пользователь и папки

```bash
adduser --system --group --home /opt/mbf mbf
mkdir -p /var/lib/mbf/uploads
chown -R mbf:mbf /opt/mbf /var/lib/mbf
```

## 4. Код

```bash
sudo -u mbf git clone https://github.com/YR2607/moldova-badminton.git /opt/mbf/app
cd /opt/mbf/app
sudo -u mbf npm ci
sudo -u mbf npm test        # все тесты должны пройти
sudo -u mbf npm run build
```

Если репозиторий приватный, создайте на сервере deploy-ключ (`ssh-keygen`, публичную часть добавьте в
GitHub → Settings → Deploy keys) и клонируйте по SSH-адресу.

## 5. Настройки (пароль админа)

```bash
cat > /etc/mbf.env <<'EOF'
ADMIN_USER=admin
ADMIN_PASSWORD="ЗАМЕНИТЕ-НА-ДЛИННЫЙ-ПАРОЛЬ-20+-СИМВОЛОВ"
PORT=3000
DATA_DIR=/var/lib/mbf
SITE_URL=https://moldovabadminton.md
ALTIUS_NEWS_API_URL=https://altius.md/api/public-news
EOF
chmod 600 /etc/mbf.env
```

Пароль сгенерируйте так: `openssl rand -base64 24`.

## 6. Перенос данных

С **вашего компьютера** (не с сервера):

```bash
scp ~/mbf-data/site.json root@IP_СЕРВЕРА:/var/lib/mbf/
scp -r ~/mbf-data/uploads/. root@IP_СЕРВЕРА:/var/lib/mbf/uploads/
```

Затем на сервере: `chown -R mbf:mbf /var/lib/mbf`.

Если `site.json` не копировать, сайт стартует с нуля из `data/site.seed.json`.

## 7. Запуск как службы

```bash
cat > /etc/systemd/system/mbf.service <<'EOF'
[Unit]
Description=Moldavian Badminton Federation site
After=network.target

[Service]
User=mbf
Group=mbf
WorkingDirectory=/opt/mbf/app
EnvironmentFile=/etc/mbf.env
ExecStart=/usr/bin/node server/index.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/var/lib/mbf

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now mbf
curl -s http://127.0.0.1:3000/health     # должно вернуть {"ok":true}
```

## 8. HTTPS и домен

```bash
cat > /etc/caddy/Caddyfile <<'EOF'
moldovabadminton.md {
	encode zstd gzip
	reverse_proxy 127.0.0.1:3000
}

www.moldovabadminton.md {
	redir https://moldovabadminton.md{uri} permanent
}
EOF
systemctl reload caddy
```

Затем у регистратора домена (или там, где лежит DNS):

- запись **A** для `@` на IP Droplet
- запись **A** для `www` на тот же IP

Пока старый сайт работает, проверьте новый через `curl http://127.0.0.1:3000/` на сервере. Переключайте DNS,
когда всё готово. Caddy выпустит сертификат сам в течение пары минут после того, как DNS обновится (до часа).

Проверка: откройте `https://moldovabadminton.md`, зайдите в `/admin`, откройте `/sitemap.xml`.

## 9. Обновление сайта

```bash
cat > /usr/local/bin/mbf-update <<'EOF'
#!/bin/sh
set -e
cd /opt/mbf/app
sudo -u mbf git fetch origin
sudo -u mbf git reset --hard origin/main
sudo -u mbf npm ci
sudo -u mbf npm test
sudo -u mbf npm run build
systemctl restart mbf
EOF
chmod +x /usr/local/bin/mbf-update
```

Когда в GitHub появился новый код: `ssh root@IP_СЕРВЕРА mbf-update`. Данные в `/var/lib/mbf` при этом не
трогаются.

## 10. Бэкапы и мониторинг

- **DigitalOcean Backups** (включены при заказе) делают снимок диска раз в неделю.
- Админка сама хранит 10 последних версий `site.json` в `/var/lib/mbf/backups/`.
- Раз в несколько месяцев скачивайте копию себе:
  `scp -r root@IP_СЕРВЕРА:/var/lib/mbf ~/mbf-backup-$(date +%F)`
- Бесплатный мониторинг: зарегистрируйтесь на [uptimerobot.com](https://uptimerobot.com), добавьте проверку
  `https://moldovabadminton.md/health` и укажите свою почту. Если сайт упадёт, придёт письмо.

## 11. Восстановление

- **Сайт не открывается:** `systemctl status mbf`, `journalctl -u mbf -n 50`, `systemctl status caddy`.
- **Откатить данные:** возьмите нужный файл из `/var/lib/mbf/backups/`, скопируйте как `/var/lib/mbf/site.json` и
  выполните `systemctl restart mbf`.
- **Сервер потерян:** создайте новый Droplet из снимка в панели DigitalOcean (Backups → Restore).

## 12. Раз в год

- Продлить домен `moldovabadminton.md` и пополнить баланс DigitalOcean.
- Раз в год (или после ошибок) зайти по SSH и выполнить `apt update && apt -y upgrade && reboot`.
- Раз в несколько месяцев смотреть, что `df -h` показывает свободное место (папка `uploads` растёт).
