
import prisma from "../config/prisma.js";

// ดูรายละเอียดสินค้าของคำสั่งซื้อ
export const getOrderDetails = async (req, res) => {
  try {
    const userID = req.user.userID;
    const orderID = Number(req.params.orderID);

    if (!Number.isInteger(orderID) || orderID <= 0) {
      return res.status(400).json({
        message: "รหัสคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    // ตรวจสอบว่าคำสั่งซื้อเป็นของผู้ใช้หรือไม่
    const order = await prisma.orders.findFirst({
      where: {
        orderID,
        userID
      }
    });

    if (!order) {
      return res.status(404).json({
        message: "ไม่พบคำสั่งซื้อ"
      });
    }

    const details = await prisma.orderDetail.findMany({
      where: { orderID },
      include: {
        product: {
          select: {
            productID: true,
            productName: true,
            description: true,
            imageUrl: true
          }
        }
      }
    });

    res.json({
      message: "แสดงรายละเอียดคำสั่งซื้อสำเร็จ",
      details
    });

  } catch (error) {
    console.error("Get order details error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงรายละเอียดคำสั่งซื้อได้"
    });
  }
};


// Admin ดูรายละเอียดคำสั่งซื้อ
export const getAllOrderDetails = async (req, res) => {
  try {
    const orderID = Number(req.params.orderID);

    if (!Number.isInteger(orderID) || orderID <= 0) {
      return res.status(400).json({
        message: "รหัสคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    const details = await prisma.orderDetail.findMany({
      where: { orderID },
      include: {
        order: {
          include: {
            user: {
              select: {
                userID: true,
                username: true,
                fullname: true
              }
            }
          }
        },
        product: true
      }
    });

    if (details.length === 0) {
      return res.status(404).json({
        message: "ไม่พบรายละเอียดคำสั่งซื้อ"
      });
    }

    res.json({
      message: "แสดงรายละเอียดคำสั่งซื้อสำเร็จ",
      details
    });

  } catch (error) {
    console.error("Get all order details error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงรายละเอียดคำสั่งซื้อได้"
    });
  }
};
