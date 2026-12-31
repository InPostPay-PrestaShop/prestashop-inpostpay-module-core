import handleAddToCartException from '../../shared/handler/handleAddToCartException';
import UndeliverableProductError from '../error/UndeliverableProductError';
import WidgetError from '../error/WidgetError';
import emitUpdateCart from './emitUpdateCart';
import getBindingApiKey from './getBindingApiKey';
import getCart from './getCart';

/**
 * @param {string} reason
 * @param {*} subject
 * @param {*} cause
 * @return {WidgetError}
 */
const reportFailure = (reason, subject, cause = new Error(reason)) => {
  // eslint-disable-next-line no-console
  console.error(`Custom add to cart failed: ${reason}`, subject, cause);

  return new WidgetError('ADD_TO_CART_FAILED', { cause });
};

/**
 * @param {object} handler
 * @param {{productId: number}} context
 * @return {boolean}
 * @throws {WidgetError}
 */
const isSupported = (handler, context) => {
  if (typeof handler?.supports !== 'function' || typeof handler?.addToCart !== 'function') {
    throw reportFailure('handler must have supports and addToCart functions', handler);
  }

  let supported;

  try {
    supported = handler.supports(context);
  } catch (err) {
    throw reportFailure('supports threw an exception', handler, err);
  }

  if (typeof supported !== 'boolean') {
    throw reportFailure('supports must return true or false', handler);
  }

  return supported;
};

/**
 * @param {{productId: number}} context
 * @return {object|null}
 * @throws {WidgetError}
 */
const findHandler = (context) => {
  const handlers = window.inpost_izi_add_to_cart_handlers;

  if (typeof handlers === 'undefined') {
    return null;
  }

  if (!Array.isArray(handlers)) {
    throw reportFailure('inpost_izi_add_to_cart_handlers must be an array', handlers);
  }

  for (let i = handlers.length - 1; i >= 0; i -= 1) {
    const handler = handlers[i];

    if (isSupported(handler, context)) {
      return handler;
    }
  }

  return null;
};

/**
 * @param {object} handler
 * @param {*} message
 * @param {number|string} productId
 * @return {UndeliverableProductError}
 */
const createRefusal = (handler, message, productId) => {
  if (typeof message === 'undefined' || message === '') {
    return new UndeliverableProductError();
  }

  if (typeof message !== 'string') {
    // eslint-disable-next-line no-console
    console.error('Custom add to cart: message must be a string', handler, message);

    return new UndeliverableProductError();
  }

  const error = new Error(message);

  setTimeout(() => {
    handleAddToCartException(error, productId);
  });

  return new UndeliverableProductError({ cause: error });
};

/**
 * @param {object} handler
 * @param {{productId: number}} context
 * @param {number|string} productId
 * @return {Promise<string>}
 * @throws {WidgetError}
 */
const runHandler = async (handler, context, productId) => {
  let result;

  try {
    result = await handler.addToCart(context);
  } catch (err) {
    throw reportFailure('addToCart failed', handler, err);
  }

  if (result?.success === false) {
    throw createRefusal(handler, result.message, productId);
  }

  if (result?.success !== true) {
    throw reportFailure(
      'addToCart must return an object with success set to true or false',
      handler,
      new Error('Invalid addToCart result', { cause: result }),
    );
  }

  emitUpdateCart(
    { idProduct: context.productId, linkAction: 'inpostizi-widget-bind' },
    await getCart(),
  );

  const key = await getBindingApiKey(true);

  if (typeof key === 'undefined') {
    throw reportFailure('addToCart reported success, but the session has no cart', handler);
  }

  return key;
};

/**
 * @param {number|string} productId
 * @return {Promise<string>|null}
 * @throws {WidgetError}
 */
const customAddToCart = (productId) => {
  const context = { productId: Number(productId) };
  const handler = findHandler(context);

  return handler ? runHandler(handler, context, productId) : null;
};

export default customAddToCart;
