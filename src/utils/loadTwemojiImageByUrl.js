const { loadImage } = require('@napi-rs/canvas');

const cachedTwemojiImages = new Map();

// Rejects when the image can't be loaded, so the caller is not left waiting forever
module.exports = async function loadTwemojiImageByUrl (url) {
  if (cachedTwemojiImages.has(url)) {
    return cachedTwemojiImages.get(url);
  }

  const image = await loadImage(url);
  if (!url.includes("discord")) cachedTwemojiImages.set(url, image);

  return image;
}
