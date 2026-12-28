#!/bin/sh
set -eu
cp generated/native.html desktop/VYRON.html
cd desktop
trap 'rm -f VYRON.html' EXIT
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -buildvcs=false -trimpath -ldflags="-s -w -H windowsgui" -o ../dist/VYRON-0.3-Windows.exe .
