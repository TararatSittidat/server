import prisma from "../config/prisma.js";

// เพิ่มสินค้าลงตะกร้า
export const addToCart = async (req, res) => {
  try {
    const userID = req.user.userID;
    const { productID, quantity } = req.body;

    const parsedProductID = Number(productID);
    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedProductID) || parsedProductID <= 0) {
      return res.status(400).json({
        message: "กรุณาระบุ productID ให้ถูกต้อง"
      });
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        message: "จำนวนสินค้าต้องเป็นจำนวนเต็มมากกว่า 0"
      });
    }

    // ตรวจสอบสินค้า
    const product = await prisma.product.findUnique({
      where: {
        productID: parsedProductID
      }
    });

    if (!product) {
      return res.status(404).json({
        message: "ไม่พบสินค้า"
      });
    }

    if (product.stock < parsedQuantity) {
      return res.status(400).json({
        message: "สินค้าในคลังมีไม่เพียงพอ",
        availableStock: product.stock
      });
    }

    // ค้นหาตะกร้าของผู้ใช้ หรือสร้างใหม่
    let cart = await prisma.cart.findFirst({
      where: { userID }
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userID }
      });
    }

    // ตรวจสอบว่าสินค้ามีอยู่ในตะกร้าแล้วหรือไม่
    const existingItem = await prisma.cartDetail.findUnique({
      where: {
        cartID_productID: {
          cartID: cart.cartID,
          productID: parsedProductID
        }
      }
    });

    let cartDetail;

    if (existingItem) {
      const newQuantity = existingItem.quantity + parsedQuantity;

      if (newQuantity > product.stock) {
        return res.status(400).json({
          message: "จำนวนสินค้าที่เลือกเกินจำนวนคงเหลือ",
          availableStock: product.stock,
          currentCartQuantity: existingItem.quantity
        });
      }

      cartDetail = await prisma.cartDetail.update({
        where: {
          cartDetailID: existingItem.cartDetailID
        },
        data: {
          quantity: newQuantity
        }
      });
    } else {
      cartDetail = await prisma.cartDetail.create({
        data: {
          cartID: cart.cartID,
          productID: parsedProductID,
          quantity: parsedQuantity,
          price: product.price
        }
      });
    }

    return res.status(201).json({
      message: "เพิ่มสินค้าลงตะกร้าสำเร็จ",
      data: cartDetail
    });
  } catch (error) {
    console.error("Add To Cart Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถเพิ่มสินค้าลงตะกร้าได้"
    });
  }
};

// ดูรายการสินค้าในตะกร้า
export const getCartDetails = async (req, res) => {
  try {
    const userID = req.user.userID;

    const cart = await prisma.cart.findFirst({
      where: { userID }
    });

    if (!cart) {
      return res.status(200).json({
        message: "ยังไม่มีสินค้าในตะกร้า",
        data: {
          items: [],
          totalQuantity: 0,
          totalPrice: 0
        }
      });
    }

    const items = await prisma.cartDetail.findMany({
      where: {
        cartID: cart.cartID
      },
      include: {
        product: {
          select: {
            productID: true,
            productName: true,
            description: true,
            price: true,
            stock: true,
            imageUrl: true
          }
        }
      },
      orderBy: {
        cartDetailID: "desc"
      }
    });

    const totalQuantity = items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const totalPrice = items.reduce(
      (total, item) => total + Number(item.price) * item.quantity,
      0
    );

    return res.status(200).json({
      message: "ดึงรายการสินค้าในตะกร้าสำเร็จ",
      data: {
        cartID: cart.cartID,
        items,
        totalQuantity,
        totalPrice
      }
    });
  } catch (error) {
    console.error("Get Cart Details Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงรายการสินค้าในตะกร้าได้"
    });
  }
};

// แก้ไขจำนวนสินค้าในตะกร้า
export const updateCartDetail = async (req, res) => {
  try {
    const userID = req.user.userID;
    const cartDetailID = Number(req.params.id);
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(cartDetailID) || cartDetailID <= 0) {
      return res.status(400).json({
        message: "cartDetailID ไม่ถูกต้อง"
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "จำนวนสินค้าต้องเป็นจำนวนเต็มมากกว่า 0"
      });
    }

    // ตรวจสอบว่าเป็นรายการในตะกร้าของผู้ใช้คนนี้
    const item = await prisma.cartDetail.findFirst({
      where: {
        cartDetailID,
        cart: {
          userID
        }
      },
      include: {
        product: true
      }
    });

    if (!item) {
      return res.status(404).json({
        message: "ไม่พบรายการสินค้าในตะกร้าของคุณ"
      });
    }

    if (quantity > item.product.stock) {
      return res.status(400).json({
        message: "จำนวนสินค้าเกินจำนวนคงเหลือ",
        availableStock: item.product.stock
      });
    }

    const updatedItem = await prisma.cartDetail.update({
      where: {
        cartDetailID
      },
      data: {
        quantity
      }
    });

    return res.status(200).json({
      message: "แก้ไขจำนวนสินค้าสำเร็จ",
      data: updatedItem
    });
  } catch (error) {
    console.error("Update Cart Detail Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถแก้ไขจำนวนสินค้าได้"
    });
  }
};

// ลบสินค้าออกจากตะกร้า
export const removeFromCart = async (req, res) => {
  try {
    const userID = req.user.userID;
    const cartDetailID = Number(req.params.id);

    if (!Number.isInteger(cartDetailID) || cartDetailID <= 0) {
      return res.status(400).json({
        message: "cartDetailID ไม่ถูกต้อง"
      });
    }

    const item = await prisma.cartDetail.findFirst({
      where: {
        cartDetailID,
        cart: {
          userID
        }
      }
    });

    if (!item) {
      return res.status(404).json({
        message: "ไม่พบรายการสินค้าในตะกร้าของคุณ"
      });
    }

    await prisma.cartDetail.delete({
      where: {
        cartDetailID
      }
    });

    return res.status(200).json({
      message: "ลบสินค้าออกจากตะกร้าสำเร็จ"
    });
  } catch (error) {
    console.error("Remove From Cart Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถลบสินค้าออกจากตะกร้าได้"
    });
  }
};