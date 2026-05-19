# 🚀 GUÍA DE INSTALACIÓN Y DESPLIEGUE
# Sistema de Garantías LeonTech
# ================================================

## PARTE 1 – INSTALAR EN TU COMPUTADORA (Windows)

### Paso 1: Instalar Node.js
1. Ve a https://nodejs.org
2. Descarga la versión LTS (ej: 20.x)
3. Instala con las opciones por defecto
4. Verifica: abre CMD y escribe `node --version`

### Paso 2: Instalar MySQL
1. Ve a https://dev.mysql.com/downloads/installer/
2. Descarga "MySQL Installer for Windows"
3. Instala "MySQL Server" + "MySQL Workbench"
4. Durante la instalación pon una contraseña para root (¡guárdala!)
5. Verifica en Workbench que conecta

### Paso 3: Descargar el proyecto
1. Descarga la carpeta `leontech` de este sistema
2. Colócala donde quieras, por ejemplo: `C:\proyectos\leontech`

### Paso 4: Crear la base de datos
1. Abre MySQL Workbench
2. Conéctate al servidor local
3. Ve a File → Open SQL Script
4. Abre el archivo `database.sql` de la carpeta del proyecto
5. Ejecuta todo (botón del rayo ⚡ o Ctrl+Shift+Enter)
6. Verifica que se creó la base de datos `leontech_garantias`

### Paso 5: Configurar variables de entorno
1. Entra a la carpeta del proyecto
2. Copia `.env.example` y renómbralo a `.env`
3. Ábrelo con el Bloc de Notas y edita:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=TU_PASSWORD_MYSQL_AQUI
DB_NAME=leontech_garantias
JWT_SECRET=CualquierCadenaLargaYSecreta2024!
PORT=3000
EMAIL_USER=tu@gmail.com
EMAIL_PASS=tu_app_password_gmail
SITE_URL=https://tu-app.railway.app
```

### Paso 6: Instalar dependencias y probar
Abre CMD en la carpeta del proyecto:
```bash
npm install
npm start
```
Abre el navegador en http://localhost:3000
- Admin: admin@leontech.com | Password: Admin2024!

---

## PARTE 2 – SUBIR A SERVIDOR GRATIS (Railway)

Railway es la mejor opción para Node.js + MySQL gratis.

### Paso 1: Preparar Git
1. Descarga e instala Git: https://git-scm.com
2. Abre CMD en la carpeta leontech:
```bash
git init
git add .
git commit -m "LeonTech Garantías - primera versión"
```

### Paso 2: Subir a GitHub
1. Ve a https://github.com y crea cuenta (gratis)
2. Crea un repositorio nuevo llamado `leontech-garantias` (privado)
3. GitHub te mostrará comandos, copia y ejecuta:
```bash
git remote add origin https://github.com/TU_USUARIO/leontech-garantias.git
git branch -M main
git push -u origin main
```

### Paso 3: Crear base de datos en Railway
1. Ve a https://railway.app y regístrate con tu cuenta de GitHub
2. Clic en "New Project" → "Provision MySQL"
3. Railway crea la base de datos automáticamente
4. Ve a la base de datos → pestaña "Variables" y anota:
   - MYSQLHOST
   - MYSQLPORT
   - MYSQLUSER
   - MYSQLPASSWORD
   - MYSQLDATABASE

### Paso 4: Importar el schema en Railway
1. En Railway, en tu MySQL, ve a "Query"
2. Copia y pega TODO el contenido de `database.sql`
3. Ejecuta (Run Query)

### Paso 5: Desplegar la app en Railway
1. En Railway: "New Project" → "Deploy from GitHub repo"
2. Selecciona `leontech-garantias`
3. Railway detecta Node.js automáticamente
4. Ve a "Variables" y agrega TODAS estas:

```
DB_HOST = (valor de MYSQLHOST de tu base de datos)
DB_PORT = (valor de MYSQLPORT)
DB_USER = (valor de MYSQLUSER)
DB_PASSWORD = (valor de MYSQLPASSWORD)
DB_NAME = (valor de MYSQLDATABASE)
JWT_SECRET = CualquierCadenaSecretaLarga2024xYz!
PORT = 3000
NODE_ENV = production
```

6. Railway redespliega automáticamente
7. Ve a "Settings" → "Domains" → "Generate Domain"
8. ¡Tu URL estará lista! Algo como: https://leontech-garantias.up.railway.app

### Paso 6: Verificar
1. Abre la URL que te dio Railway
2. Intenta login con: admin@leontech.com | Admin2024!
3. ¡Cambia la contraseña del admin inmediatamente!

---

## PARTE 3 – CONFIGURAR GMAIL (para envío de correos)

1. Ve a tu cuenta de Google → Seguridad
2. Activa "Verificación en 2 pasos"
3. Ve a "Contraseñas de aplicación"
4. Crea una nueva para "Correo" / "Windows"
5. Copia la contraseña de 16 dígitos
6. Ponla en EMAIL_PASS de Railway

---

## FLUJO DE USO

### Como Administrador:
1. Login con admin@leontech.com
2. El cliente se registra en el sistema (o el admin lo registra)
3. Admin va a "Registrar Equipo"
4. Ingresa el correo del cliente, datos del equipo y fecha de compra
5. El sistema calcula automáticamente la fecha de vencimiento

### Como Cliente:
1. Se registra con sus datos
2. Inicia sesión
3. Ve sus equipos en "Mis Equipos"
4. Puede consultar por número de serie sin login

### Consulta pública:
- Cualquier persona puede buscar por número de serie
- Sin necesidad de cuenta

---

## CREDENCIALES POR DEFECTO

- Admin: admin@leontech.com / Admin2024!
- ⚠️ CAMBIA LA CONTRASEÑA DESPUÉS DE INSTALAR

---

## SOPORTE DE TABLAS MySQL

- `usuarios` → clientes y admins del sistema
- `productos` → equipos registrados
- `garantias` → vincula cliente + equipo + fechas
- `consultas_garantia` → log de consultas realizadas

---

## PROBLEMAS COMUNES

❌ "Error al conectar a MySQL"
→ Verifica DB_HOST, DB_USER, DB_PASSWORD en .env

❌ "Cannot GET /"
→ Asegúrate de que existe public/index.html

❌ Railway no detecta el start
→ Verifica que package.json tenga "start": "node server.js"

❌ Variables no se leen
→ En Railway, todas las variables deben estar en la sección "Variables" del servicio, no de la base de datos
