
import prisma from "../config/prisma.js";

// สร้างตะกร้าสินค้า
export const createCart = async (req, res) => {
  try {
    const userID = req.user.userID;

    const existingCart = await prisma.cart.findFirst({
      where: { userID },
      include: { details: true }
    });

    if (existingCart) {
      return res.status(200).json({
        message: "คุณมีตะกร้าสินค้าอยู่แล้ว",
        data: existingCart
      });
    }

    const cart = await prisma.cart.create({
      data: {
        userID
      }
    });

    return res.status(201).json({
      message: "สร้างตะกร้าสินค้าสำเร็จ",
      data: cart
    });
  } catch (error) {
    console.error("Create Cart Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถสร้างตะกร้าสินค้าได้"
    });
  }
};

// ดูตะกร้าสินค้าของตัวเอง
export const getMyCart = async (req, res) => {
  try {
    const userID = req.user.userID;

    let cart = await prisma.cart.findFirst({
      where: { userID },
      include: {
        details: {
          include: {
            product: {
              select: {
                productID: true,
                productName: true,
                price: true,
                stock: true,
                imageUrl: true
              }
            }
          }
        }
      }
    });

    // หากยังไม่มีตะกร้า ให้สร้างให้อัตโนมัติ
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userID },
        include: {
          details: {
            include: {
              product: true
            }
          }
        }
      });
    }

    const totalPrice = cart.details.reduce(
      (total, item) =>
        total + Number(item.price) * item.quantity,
      0
    );

    return res.status(200).json({
      message: "ดึงข้อมูลตะกร้าสินค้าสำเร็จ",
      data: {
        ...cart,
        totalPrice
      }
    });
  } catch (error) {
    console.error("Get Cart Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลตะกร้าสินค้าได้"
    });
  }
};

// ล้างสินค้าออกจากตะกร้าทั้งหมด
export const clearCart = async (req, res) => {
  try {
    const userID = req.user.userID;

    const cart = await prisma.cart.findFirst({
      where: { userID }
    });

    if (!cart) {
      return res.status(404).json({
        message: "ไม่พบตะกร้าสินค้า"
      });
    }

    await prisma.cartDetail.deleteMany({
      where: {
        cartID: cart.cartID
      }
    });

    return res.status(200).json({
      message: "ล้างตะกร้าสินค้าสำเร็จ"
    });
  } catch (error) {
    console.error("Clear Cart Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถล้างตะกร้าสินค้าได้"
    });
  }
};
