
import prisma from "../config/prisma.js";

// สร้างคำสั่งซื้อจากตะกร้าสินค้า
export const createOrder = async (req, res) => {
  try {
    const userID = req.user.userID;

    const order = await prisma.$transaction(async (tx) => {
      // ค้นหาตะกร้าของผู้ใช้
      const cart = await tx.cart.findFirst({
        where: { userID },
        include: {
          details: {
            include: {
              product: true
            }
          }
        }
      });

      if (!cart || cart.details.length === 0) {
        throw new Error("CART_EMPTY");
      }

      // คำนวณยอดรวมเป็นหน่วยสตางค์ เพื่อลดปัญหาทศนิยม
      let totalCents = 0;

      for (const item of cart.details) {
        if (item.quantity <= 0) {
          throw new Error("INVALID_QUANTITY");
        }

        if (item.product.stock < item.quantity) {
          throw new Error(`OUT_OF_STOCK:${item.product.productName}`);
        }

        const priceCents = Math.round(
          Number(item.price.toString()) * 100
        );

        totalCents += priceCents * item.quantity;
      }

      // ตัดสต็อกสินค้า หากสินค้าไม่พอจะยกเลิก Transaction ทั้งหมด
      for (const item of cart.details) {
        const result = await tx.product.updateMany({
          where: {
            productID: item.productID,
            stock: { gte: item.quantity }
          },
          data: {
            stock: { decrement: item.quantity }
          }
        });

        if (result.count !== 1) {
          throw new Error(`OUT_OF_STOCK:${item.product.productName}`);
        }
      }

      // สร้างคำสั่งซื้อและรายละเอียดสินค้า
      const newOrder = await tx.orders.create({
        data: {
          userID,
          totalPrice: (totalCents / 100).toFixed(2),
          orderStatus: "pending",
          details: {
            create: cart.details.map((item) => ({
              productID: item.productID,
              quantity: item.quantity,
              price: item.price
            }))
          }
        },
        include: {
          details: {
            include: {
              product: true
            }
          },
          payment: true
        }
      });

      // ลบสินค้าออกจากตะกร้า
      await tx.cartDetail.deleteMany({
        where: { cartID: cart.cartID }
      });

      return newOrder;
    });

    res.status(201).json({
      message: "สร้างคำสั่งซื้อสำเร็จ",
      order
    });

  } catch (error) {
    if (error.message === "CART_EMPTY") {
      return res.status(400).json({
        message: "ไม่มีสินค้าในตะกร้า"
      });
    }

    if (error.message === "INVALID_QUANTITY") {
      return res.status(400).json({
        message: "จำนวนสินค้าไม่ถูกต้อง"
      });
    }

    if (error.message.startsWith("OUT_OF_STOCK:")) {
      return res.status(400).json({
        message: `สินค้าไม่เพียงพอ: ${error.message.split(":")[1]}`
      });
    }

    console.error("Create order error:", error);
    res.status(500).json({
      message: "ไม่สามารถสร้างคำสั่งซื้อได้"
    });
  }
};


// ดูคำสั่งซื้อทั้งหมดของผู้ใช้ที่เข้าสู่ระบบ
export const getMyOrders = async (req, res) => {
  try {
    const userID = req.user.userID;

    const orders = await prisma.orders.findMany({
      where: { userID },
      include: {
        details: {
          include: {
            product: {
              select: {
                productID: true,
                productName: true,
                imageUrl: true
              }
            }
          }
        },
        payment: true
      },
      orderBy: {
        orderDate: "desc"
      }
    });

    res.json({
      message: "แสดงคำสั่งซื้อสำเร็จ",
      orders
    });

  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลคำสั่งซื้อได้"
    });
  }
};


// ดูคำสั่งซื้อรายการเดียวของผู้ใช้
export const getOrderById = async (req, res) => {
  try {
    const userID = req.user.userID;
    const orderID = Number(req.params.id);

    if (!Number.isInteger(orderID) || orderID <= 0) {
      return res.status(400).json({
        message: "รหัสคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    const order = await prisma.orders.findFirst({
      where: {
        orderID,
        userID
      },
      include: {
        details: {
          include: {
            product: true
          }
        },
        payment: true
      }
    });

    if (!order) {
      return res.status(404).json({
        message: "ไม่พบคำสั่งซื้อ"
      });
    }

    res.json({
      message: "แสดงรายละเอียดคำสั่งซื้อสำเร็จ",
      order
    });

  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลคำสั่งซื้อได้"
    });
  }
};


// ยกเลิกคำสั่งซื้อ (ยกเลิกได้เฉพาะ pending)
export const cancelOrder = async (req, res) => {
  try {
    const userID = req.user.userID;
    const orderID = Number(req.params.id);

    if (!Number.isInteger(orderID) || orderID <= 0) {
      return res.status(400).json({
        message: "รหัสคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.orders.findFirst({
        where: {
          orderID,
          userID
        },
        include: {
          details: true
        }
      });

      if (!existingOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (existingOrder.orderStatus !== "pending") {
        throw new Error("CANNOT_CANCEL");
      }

      // เปลี่ยนสถานะเฉพาะรายการที่ยัง pending
      const updated = await tx.orders.updateMany({
        where: {
          orderID,
          userID,
          orderStatus: "pending"
        },
        data: {
          orderStatus: "cancelled"
        }
      });

      if (updated.count !== 1) {
        throw new Error("CANNOT_CANCEL");
      }

      // คืนสต็อกสินค้า
      for (const item of existingOrder.details) {
        await tx.product.update({
          where: {
            productID: item.productID
          },
          data: {
            stock: {
              increment: item.quantity
            }
          }
        });
      }

      return tx.orders.findUnique({
        where: { orderID },
        include: {
          details: {
            include: {
              product: true
            }
          },
          payment: true
        }
      });
    });

    res.json({
      message: "ยกเลิกคำสั่งซื้อสำเร็จ",
      order
    });

  } catch (error) {
    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        message: "ไม่พบคำสั่งซื้อ"
      });
    }

    if (error.message === "CANNOT_CANCEL") {
      return res.status(400).json({
        message: "คำสั่งซื้อนี้ไม่สามารถยกเลิกได้"
      });
    }

    console.error("Cancel order error:", error);
    res.status(500).json({
      message: "ไม่สามารถยกเลิกคำสั่งซื้อได้"
    });
  }
};


// Admin ดูคำสั่งซื้อทั้งหมด
export const getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.orders.findMany({
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            fullname: true,
            email: true
          }
        },
        details: {
          include: {
            product: true
          }
        },
        payment: true
      },
      orderBy: {
        orderDate: "desc"
      }
    });

    res.json({
      message: "แสดงคำสั่งซื้อทั้งหมดสำเร็จ",
      orders
    });

  } catch (error) {
    console.error("Get all orders error:", error);
    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลคำสั่งซื้อได้"
    });
  }
};


// Admin เปลี่ยนสถานะคำสั่งซื้อ
export const updateOrderStatus = async (req, res) => {
  try {
    const orderID = Number(req.params.id);
    const { orderStatus } = req.body;

    const allowedStatus = [
      "pending",
      "paid",
      "processing",
      "shipped",
      "completed",
      "cancelled"
    ];

    if (!Number.isInteger(orderID) || orderID <= 0) {
      return res.status(400).json({
        message: "รหัสคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    if (!allowedStatus.includes(orderStatus)) {
      return res.status(400).json({
        message: "สถานะคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    const existingOrder = await prisma.orders.findUnique({
      where: { orderID }
    });

    if (!existingOrder) {
      return res.status(404).json({
        message: "ไม่พบคำสั่งซื้อ"
      });
    }

    const order = await prisma.orders.update({
      where: { orderID },
      data: { orderStatus }
    });

    res.json({
      message: "เปลี่ยนสถานะคำสั่งซื้อสำเร็จ",
      order
    });

  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({
      message: "ไม่สามารถเปลี่ยนสถานะคำสั่งซื้อได้"
    });
  }
};
