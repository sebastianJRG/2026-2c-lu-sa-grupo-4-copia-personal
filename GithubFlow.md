# Flujo de trabajo con Git
Para el desarrollo del proyecto se utilizará **GitHub Flow**, manteniendo `main` como la rama principal y estable del repositorio.
El desarrollo de nuevas funcionalidades y correcciones se realizará en ramas separadas. Los cambios deberán integrarse a `main` mediante **Pull Requests**, evitando trabajar directamente sobre la rama principal.
## Rama principal
La rama `main` contiene la versión integrada y estable del proyecto.
Antes de comenzar una nueva tarea, se debe actualizar la copia local de `main`:

```bash
git switch main
git pull origin main
```

A partir de esta versión actualizada se crea una nueva rama para realizar el trabajo.
## Creación de ramas
Cada cambio se desarrolla en una rama independiente.
Se utilizará la siguiente convención para los nombres:
```text
<tipo>/<descripcion-corta>
```
Los principales tipos de rama serán:
- `feature/`: incorporación de una nueva funcionalidad.
- `fix/`: corrección de un error.
- `test/`: incorporación o modificación de tests.
- `docs/`: cambios exclusivamente relacionados con documentación.
- `refactor/`: modificaciones internas que no cambian el comportamiento esperado del sistema.

La descripción debe ser breve, utilizar minúsculas y separar las palabras mediante guiones.

Ejemplos:
```text
feature/crear-proyectos
feature/registro-colaboradores
fix/validacion-habilidades
fix/creacion-colectivos
test/jest
test/proyecto-service
docs/api-rest
refactor/proyecto-service
```

Por ejemplo, para solucionar un problema en la validación de habilidades:
```bash
git switch main
git pull origin main
git switch -c fix/validacion-habilidades
```
