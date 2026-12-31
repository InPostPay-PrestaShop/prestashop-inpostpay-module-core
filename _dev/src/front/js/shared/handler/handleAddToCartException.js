import selectorsMap from '../map/selectorsMap';
import buildAlertBlock from '../utils/buildAlertBlock';

/**
 * @param selector {string}
 * @param productId {number|string|null}
 * @return {HTMLElement|null|undefined}
 */
const findButtonWrapper = (selector, productId) => {
  if (productId === null) {
    return document.querySelector(selector);
  }

  // The selector can be overridden with a comma-separated list, so an attribute must not be appended to it
  return Array.from(document.querySelectorAll(selector)).find(
    (block) => block.dataset.idProduct === String(productId),
  );
};

/**
 * @param error {Error}
 * @param productId {number|string|null}
 */
const handleAddToCartException = (error, productId = null) => {
  const { inpostIziProductButtonWrapper, inpostIziAddToCartAlert } = selectorsMap();
  const alertBlock = buildAlertBlock(
    error.message,
    'danger',
    inpostIziAddToCartAlert.replace('.', ''),
  );

  const btnWrapper = findButtonWrapper(inpostIziProductButtonWrapper, productId);

  if (btnWrapper) {
    const currentAlert = btnWrapper.querySelector(inpostIziAddToCartAlert);

    if (currentAlert) {
      currentAlert.remove();
    }

    btnWrapper.prepend(alertBlock);
  } else if (productId !== null) {
    // eslint-disable-next-line no-console
    console.error(`No InPost Pay button block found for product ${productId}`, error);
  }
};

export default handleAddToCartException;
