import getConfirmationUrlRequest from '../http/getConfirmationUrlRequest';
import getCart from './getCart';

const handleBasketEvent = async (event) => {
  if (event === 'basketProductChanged' || event === 'basketDeleted') {
    prestashop.emit('updateCart', {
      reason: {
        linkAction: 'refresh',
      },
      resp: await getCart(),
    });
  } else if (event === 'orderCreated') {
    try {
      window.location.href = await getConfirmationUrlRequest();
    } catch (e) {
      return false;
    }
  }

  return true;
};

export default handleBasketEvent;
