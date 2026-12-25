version=$(cat package.json \
  | grep version \
  | head -1 \
  | awk -F: '{gsub(/"/,"",$2);gsub(/[[:space:]]*/,"",$2); print $2}' \
  | sed 's/[",]//g')
echo $version

docker build --build-arg app_version="$version" -t "aegor/datalens-ui:$version" --progress=plain .
