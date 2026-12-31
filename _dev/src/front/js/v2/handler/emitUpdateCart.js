/**
 * @param {object} reason
 * @param {object} resp
 */
const emitUpdateCart = (reason, resp) => {
  try {
    prestashop.emit('updateCart', { reason, resp });
  } catch (err) {
    // Listener failures must not affect widget flow
    // eslint-disable-next-line no-console
    console.error('updateCart listener failed', err);
  }
};

export default emitUpdateCart;
