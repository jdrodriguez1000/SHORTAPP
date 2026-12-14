#!/usr/bin/env bash
# Prepara web/.env.local de la carpeta de un breaker o del debugger (T-018, G3-d; L-096; playbook §8).
# Lo corre el USUARIO con `!` (el Manager no lee .env.local): copia el archivo de origen cambiando SOLO
# DATABASE_URL por la conexión de la rama de Neon del agente y quitando las claves de Resend (RESEND_*),
# para que el agente no mande correos reales ni vea esas claves. Nunca imprime valores: solo nombres de claves.
#
# Supone que cada valor del origen ocupa UNA sola línea: en un valor de varias líneas, una línea suelta que
# parezca "ALGO=" se imprimiría como nombre de clave (T-021, DT-037).
#
# Uso: bash .claude/scripts/env-breakers.sh <origen .env.local> <destino .env.local> <archivo con la conexión>
#   <archivo con la conexión>: una sola línea, la que el Manager guardó con `neonctl connection-string … > archivo`.
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "Uso: env-breakers.sh <origen .env.local> <destino .env.local> <archivo con la conexión>" >&2
  exit 2
fi
source_file=$1; target_file=$2; connection_file=$3

[ -f "$source_file" ] || { echo "No existe el archivo de origen." >&2; exit 2; }
[ -f "$connection_file" ] || { echo "No existe el archivo con la conexión." >&2; exit 2; }
# Also covers "source and target are the same file": the target would already exist.
[ -e "$target_file" ] && { echo "El destino ya existe: no se sobrescribe (bórrelo a mano si es de una carpeta de agente)." >&2; exit 2; }

connection=$(head -n 1 "$connection_file" | tr -d '\r')
case "$connection" in
  postgres://*|postgresql://*) ;;
  *) echo "El archivo con la conexión no empieza por postgres:// o postgresql://." >&2; exit 2 ;;
esac

tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
# Se quitan DATABASE_URL (se agrega la nueva al final) y toda clave RESEND_*, también comentadas; lo demás se copia igual.
grep -v -E '^[[:space:]]*(#[[:space:]]*)*(export[[:space:]]+)?(DATABASE_URL|RESEND_[A-Za-z0-9_]*)[[:space:]]*=' "$source_file" | tr -d '\r' > "$tmp" || true
printf 'DATABASE_URL=%s\n' "$connection" >> "$tmp"
mv "$tmp" "$target_file"
trap - EXIT

echo "Listo. Claves escritas en el destino (sin valores):"
# Solo líneas "CLAVE=": una línea suelta de un valor de varias líneas no se imprime.
grep -o -E '^[[:space:]]*(export[[:space:]]+)?[A-Za-z_][A-Za-z0-9_]*[[:space:]]*=' "$target_file" | sed -E 's/^[[:space:]]*(export[[:space:]]+)?/  /; s/[[:space:]]*=$//'
