# frontend/Dockerfile

# Usa una imagen base de Node.js para construir la aplicación
FROM node:18-alpine as build-stage

WORKDIR /app/frontend

# Copia package.json y package-lock.json e instala las dependencias
COPY package*.json ./
RUN npm install

# Copia el resto del código de la aplicación y construye el frontend
COPY . .
RUN npm run build

# Usa una imagen base de Nginx para servir los archivos estáticos de la aplicación
FROM nginx:stable-alpine as production-stage

# Copia los archivos de construcción del frontend al directorio de Nginx
COPY --from=build-stage /app/frontend/dist /usr/share/nginx/html

# Copia una configuración personalizada de Nginx (opcional, si es necesaria)
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expone el puerto 80 para el servidor web
EXPOSE 80

# Comando para iniciar Nginx
CMD ["nginx", "-g", "daemon off;"] 