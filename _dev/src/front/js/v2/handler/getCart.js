import getCartRequest from '../http/getCartRequest';

/**
 * @return {Promise<object>}
 */
const getCart = async () => {
  try {
    return await getCartRequest();
  } catch (e) {
    return {
      cart: window.prestashop.cart,
    };
  }
};

export default getCart;
