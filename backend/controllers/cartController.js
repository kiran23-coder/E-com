import Cart from '../models/Cart.js';

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price discountPrice images stock variants');
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res) => {
  const { productId, quantity, variant } = req.body;

  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex((item) => {
      const isSameProduct = item.product.toString() === productId;
      const isSameVariant = !variant || (
        (!item.variant && !variant) ||
        (item.variant && variant && item.variant.size === variant.size && item.variant.color === variant.color)
      );
      return isSameProduct && isSameVariant;
    });

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += (Number(quantity) || 1);
    } else {
      cart.items.push({
        product: productId,
        quantity: Number(quantity) || 1,
        variant
      });
    }

    await cart.save();
    const updatedCart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price discountPrice images stock variants');
    res.status(201).json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update cart item quantity / variant
// @route   PUT /api/cart
// @access  Private
export const updateCartItem = async (req, res) => {
  const { productId, quantity, variant } = req.body;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex((item) => {
      const isSameProduct = item.product.toString() === productId;
      const isSameVariant = !variant || (
        (!item.variant && !variant) ||
        (item.variant && variant && item.variant.size === variant.size && item.variant.color === variant.color)
      );
      return isSameProduct && isSameVariant;
    });

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = Number(quantity);
      await cart.save();
      const updatedCart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price discountPrice images stock variants');
      res.json(updatedCart);
    } else {
      res.status(404).json({ message: 'Item not found in cart' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
export const removeFromCart = async (req, res) => {
  const { productId } = req.params;
  const { size, color } = req.query;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items = cart.items.filter((item) => {
      const isSameProduct = item.product.toString() === productId;
      if (!isSameProduct) return true;

      if (size || color) {
        const sizeMatch = !size || (item.variant && item.variant.size === size);
        const colorMatch = !color || (item.variant && item.variant.color === color);
        return !(sizeMatch && colorMatch);
      }
      return false;
    });

    await cart.save();
    const updatedCart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price discountPrice images stock variants');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
