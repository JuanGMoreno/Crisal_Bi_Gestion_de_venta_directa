# Crisal | Sistema de gestión comercial

Crisal es una aplicación full-stack para un negocio de venta directa. Centraliza productos, clientes, inventario y ventas, y conecta cada operación comercial con el stock disponible. El proyecto se desarrolló para una cliente real; este repositorio muestra su arquitectura y código, pero no publica datos ni credenciales del negocio.

**[Abrir aplicación](https://crisal-bi-gestion-de-venta-directa.vercel.app)** · El sistema requiere una cuenta autorizada para entrar a sus módulos privados.

## Vista previa

![Vista de Crisal](https://raw.githubusercontent.com/JuanGMoreno/Mi-Portafolio-/main/public/images/projects/Crisal/foto1-crisal.webp)

La captura se conserva en el [repositorio de mi portafolio](https://github.com/JuanGMoreno/Mi-Portafolio-).

## Qué resuelve

- **Ventas e inventario conectados:** valida existencias antes de registrar ventas con varios productos, descuenta stock y lo restituye al anular una venta.
- **Trazabilidad:** registra entradas de inventario y mantiene disponible el historial de movimientos por producto y lote.
- **Operación diaria:** administra productos, categorías, clientes y ventas desde una interfaz autenticada.
- **Datos separados:** la API asocia las operaciones al negocio autenticado y protege las rutas privadas.
- **Imágenes de producto:** admite carga de archivos mediante Cloudinary.

## Tecnologías

| Capa | Herramientas principales |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, TanStack Query y Table, React Hook Form, Zod y Zustand |
| Backend | Node.js, Express 5, Sequelize, JWT, Multer y Cloudinary |
| Datos | PostgreSQL |
| Calidad | Jest, Supertest, Playwright y documentación OpenAPI/Swagger |

## Arquitectura

```text
App/
├── BackEnd/
│   ├── src/routes/         Contratos HTTP
│   ├── src/controllers/    Entrada y salida de cada petición
│   ├── src/services/       Reglas de negocio
│   ├── src/repositories/   Acceso a datos
│   ├── src/models/         Modelo relacional
│   └── tests/              Pruebas unitarias e integración
└── FrontEnd/
    └── just-frontend/
        ├── src/app/        Rutas y layouts de Next.js
        ├── src/features/   Módulos funcionales
        ├── src/shared/     Componentes y utilidades comunes
        └── e2e/           Flujos de Playwright
```

El frontend consume la API REST del backend. En el servidor, rutas, controladores, servicios y repositorios separan HTTP, reglas comerciales y persistencia. Los cambios de ventas e inventario se coordinan para mantener consistencia.

## Ejecutar en local

Necesitas Node.js, npm y una instancia de PostgreSQL. Para probar la carga de imágenes y los avisos por correo también se requieren credenciales de Cloudinary y SMTP. Usa los archivos de ejemplo; nunca subas `.env` ni claves reales.

```bash
git clone https://github.com/JuanGMoreno/Crisal_Bi_Gestion_de_venta_directa.git
cd Crisal_Bi_Gestion_de_venta_directa
```

### API

Desde la raíz del repositorio:

```bash
cd App/BackEnd
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

Revisa en `.env` los valores locales de PostgreSQL, JWT, Cloudinary y SMTP. La API usa `http://localhost:4001/api`; su documentación se sirve en [http://localhost:4001/api/docs](http://localhost:4001/api/docs). El documento OpenAPI en JSON está en `/api/docs/openapi.json`.

### Interfaz

En **otra terminal**, desde la raíz del repositorio:

```bash
cd App/FrontEnd/just-frontend
npm install
cp .env.example .env.local
npm run dev
```

Con `NEXT_PUBLIC_API_URL=http://localhost:4001/api`, la interfaz estará en [http://localhost:3000](http://localhost:3000). Configura también `NEXT_PUBLIC_SITE_URL` según el entorno. El backend y PostgreSQL deben estar activos para utilizar los módulos autenticados.

## Comprobaciones

```bash
# En App/BackEnd
npm test
npm run test:integration

# En App/FrontEnd/just-frontend
npm run lint
npm run build
npm test
npm run test:e2e
```

Las pruebas E2E necesitan la configuración descrita en [`App/FrontEnd/just-frontend/.env.e2e.example`](App/FrontEnd/just-frontend/.env.e2e.example). Los detalles de pruebas del backend están en [`App/BackEnd/TESTING.md`](App/BackEnd/TESTING.md).

## Estado y acceso

Es un producto en desarrollo activo para una cliente. La aplicación publicada requiere inicio de sesión; no se ofrecen credenciales públicas porque los datos operativos deben permanecer protegidos. Las capturas y este README permiten evaluar el alcance sin acceso a esa información.
