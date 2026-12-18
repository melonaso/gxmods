S=$(cd "$(dirname "$0")/../.." && pwd)/out/qa; mkdir -p $S
cd "$(dirname "$0")/../.."
exec 9>$S/b.lock; flock 9
for e in "$@"; do rm -rf episodes/$e/build/parts; bash tools/build.sh $e > $S/build-$e.log 2>&1; echo "$e $?" >> $S/qy.txt; done
