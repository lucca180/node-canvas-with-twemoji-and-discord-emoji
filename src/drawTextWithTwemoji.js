const splitEntitiesFromText = require('./utils/splitEntitiesFromText');
const loadTwemojiImageByUrl = require('./utils/loadTwemojiImageByUrl');
const getFontSizeByCssFont = require('./utils/getFontSizeByCssFont');

const measureText = require('./measureText');

module.exports = async function drawTextWithEmoji (
  context,
  fillType,
  text,
  x,
  y,
  {
    maxWidth = Infinity,
    emojiSideMarginPercent = 0.1,
    emojiTopMarginPercent = 0.1
  } = {}
) {
  const textEntities = splitEntitiesFromText(text);
  const fontSize = getFontSizeByCssFont(context.font);
  const baseLine = context.measureText(' ').alphabeticBaseline;

  const textAlign = context.textAlign;

  const emojiSideMargin = fontSize * emojiSideMarginPercent;
  const emojiTopMargin = fontSize * emojiTopMarginPercent;
  const textWidth = measureText(context, text, { emojiSideMarginPercent }).width;

  // for Text align
  let textLeftMargin = 0;

  if (!['', 'left', 'start'].includes(textAlign)) {
    context.textAlign = 'left';

    switch (textAlign) {
      case 'center':
        textLeftMargin = -textWidth / 2;
        break;

      case 'right':
      case 'end':
        textLeftMargin = -textWidth;
        break;
    }
  }

  // Drawing
  let currentWidth = 0;

  // Squeeze the text horizontally to fit maxWidth, like the native fillText does
  const scale = textWidth > maxWidth ? maxWidth / textWidth : 1;

  if (scale !== 1) {
    context.save();
    context.scale(scale, 1);
    x = x / scale;
  }

  try {
    for (let i = 0; i < textEntities.length; i++) {
      const entity = textEntities[i];
      if (typeof entity === 'string') {
        // Common text case
        if (fillType === 'fill') {
          context.fillText(entity, textLeftMargin + x + currentWidth, y);
        } else {
          context.strokeText(entity, textLeftMargin + x + currentWidth, y);
        }

        currentWidth += context.measureText(entity).width;
      } else {
        // Emoji case
        const emoji = await loadTwemojiImageByUrl(entity.url);

        context.drawImage(
          emoji,
          textLeftMargin + x + currentWidth + emojiSideMargin,
          y + emojiTopMargin - baseLine,
          fontSize,
          fontSize
        );

        currentWidth += fontSize + (emojiSideMargin * 2);
      }
    }
  } finally {
    // Restore, even if an emoji failed to load
    if (scale !== 1) {
      context.restore();
    }

    if (textAlign) {
      context.textAlign = textAlign;
    }
  }
}
