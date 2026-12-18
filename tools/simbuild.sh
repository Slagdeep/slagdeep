#!/bin/sh
# make a sim build from a game build: sh simbuild.sh in.html out.html
sed 's/window.__g={/window.__g={nearestFloor,pickBase,CLS,SLOTS,clsStart,gainXp,skillRange,effLvl,/' "$1" > "$2"
