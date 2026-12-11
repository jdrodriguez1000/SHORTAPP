#!/usr/bin/env bash
# Prepara web/.env.local de la carpeta de un breaker o del debugger (T-018, G3-d; L-096; playbook §8).
# Lo corre el USUARIO con `!` (el Manager no lee .env.local): copia el archivo de origen cambiando SOLO
# DATABASE_URL por la conexión de la rama de Neon del agente y quitando las claves de Resend (RESEND_*),
# para que el agente no mande correos reales ni vea esas claves. Nunca imprime valores: solo nombres de claves.
#
# Uso: bash .claude/scripts/env-breakers.sh <origen .env.local> <destino .env.local> <archivo con la conexión>
#   <archivo con la conexión>: una sola línea, la que el Manager guardó con `neonctl connection-string … > archivo`.
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "Uso: env-breakers.sh <origen .env.local> <destino .env.local> <archivo con la conexión>" >&2
  exit 2
fi
origen=$1; destino=$2; conexion_archivo=$3

[ -f "$origen" ] || { echo "No existe el archivo de origen." >&2; exit 2; }
[ -f "$conexion_archivo" ] || { echo "No existe el archivo con la conexión." >&2; exit 2; }
[ -e "$destino" ] && { echo "El destino ya existe: no se sobrescribe (bórrelo a mano si es de una carpeta de agente)." >&2; exit 2; }
[ "$(realpath -m "$origen")" != "$(realpath -m "$destino")" ] || { echo "El origen y el destino son el mismo archivo." >&2; exit 2; }

conexion=$(head -n 1 "$conexion_archivo" | tr -d '\r')
case "$conexion" in
  postgres://*|postgresql://*) ;;
  *) echo "El archivo con la conexión no empieza por postgres:// o postgresql://." >&2; exit 2 ;;
esac

tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
# Se quitan DATABASE_URL (se agrega la nueva al final) y toda clave RESEND_*; lo demás se copia igual.
grep -v -E '^[[:space:]]*(export[[:space:]]+)?(DATABASE_URL|RESEND_[A-Za-z0-9_]*)[[:space:]]*=' "$origen" | tr -d '\r' > "$tmp" || true
printf 'DATABASE_URL=%s\n' "$conexion" >> "$tmp"
mv "$tmp" "$destino"
trap - EXIT

echo "Listo. Claves escritas en el destino (sin valores):"
grep -o -E '^[[:space:]]*(export[[:space:]]+)?[A-Za-z_][A-Za-z0-9_]*' "$destino" | sed -E 's/^[[:space:]]*(export[[:space:]]+)?/  /'
