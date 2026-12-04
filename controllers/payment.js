
import prisma from "../config/prisma.js";

// บันทึกข้อมูลการชำระเงิน
export const createPayment = async (req, res) => {
  try {
    const userID = req.user.userID;
    const { orderID, paymentMethod } = req.body;

    if (!orderID || !paymentMethod) {
      return res.status(400).json({
        message: "กรุณากรอกรหัสคำสั่งซื้อและวิธีการชำระเงิน"
      });
    }

    const id = Number(orderID);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "รหัสคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    const allowedMethods = [
      "bank_transfer",
      "cash_on_delivery",
      "credit_card"
    ];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        message: "วิธีการชำระเงินไม่ถูกต้อง"
      });
    }

    // ตรวจสอบว่าคำสั่งซื้อเป็นของผู้ใช้
    const order = await prisma.orders.findFirst({
      where: {
        orderID: id,
        userID
      }
    });

    if (!order) {
      return res.status(404).json({
        message: "ไม่พบคำสั่งซื้อ"
      });
    }

    if (order.orderStatus !== "pending") {
      return res.status(400).json({
        message: "คำสั่งซื้อนี้ไม่สามารถบันทึกการชำระเงินได้"
      });
    }

    // ตรวจสอบว่ามีข้อมูล Payment อยู่แล้วหรือไม่
    const existingPayment = await prisma.payment.findUnique({
      where: { orderID: id }
    });

    if (existingPayment) {
      return res.status(409).json({
        message: "คำสั่งซื้อนี้มีข้อมูลการชำระเงินแล้ว"
      });
    }

    const payment = await prisma.payment.create({
      data: {
        orderID: id,
        paymentMethod,
        paymentStatus: "pending"
      }
    });

    res.status(201).json({
      message: "บันทึกข้อมูลการชำระเงินสำเร็จ",
      payment
    });

  } catch (error) {
    console.error("Create payment error:", error);

    res.status(500).json({
      message: "ไม่สามารถบันทึกข้อมูลการชำระเงินได้"
    });
  }
};


// ดูข้อมูลการชำระเงินของผู้ใช้
export const getMyPayments = async (req, res) => {
  try {
    const userID = req.user.userID;

    const payments = await prisma.payment.findMany({
      where: {
        order: {
          userID
        }
      },
      include: {
        order: true
      },
      orderBy: {
        paymentDate: "desc"
      }
    });

    res.json({
      message: "แสดงข้อมูลการชำระเงินสำเร็จ",
      payments
    });

  } catch (error) {
    console.error("Get payments error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลการชำระเงินได้"
    });
  }
};


// ดูข้อมูลการชำระเงินรายการเดียว
export const getPaymentByOrderId = async (req, res) => {
  try {
    const userID = req.user.userID;
    const orderID = Number(req.params.orderID);

    if (!Number.isInteger(orderID) || orderID <= 0) {
      return res.status(400).json({
        message: "รหัสคำสั่งซื้อไม่ถูกต้อง"
      });
    }

    const payment = await prisma.payment.findFirst({
      where: {
        orderID,
        order: {
          userID
        }
      },
      include: {
        order: true
      }
    });

    if (!payment) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลการชำระเงิน"
      });
    }

    res.json({
      message: "แสดงข้อมูลการชำระเงินสำเร็จ",
      payment
    });

  } catch (error) {
    console.error("Get payment error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลการชำระเงินได้"
    });
  }
};


// Admin ดูข้อมูลการชำระเงินทั้งหมด
export const getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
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
        }
      },
      orderBy: {
        paymentDate: "desc"
      }
    });

    res.json({
      message: "แสดงข้อมูลการชำระเงินทั้งหมดสำเร็จ",
      payments
    });

  } catch (error) {
    console.error("Get all payments error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลการชำระเงินทั้งหมดได้"
    });
  }
};


// Admin ยืนยันสถานะการชำระเงิน
export const updatePaymentStatus = async (req, res) => {
  try {
    const paymentID = Number(req.params.id);
    const { paymentStatus } = req.body;

    const allowedStatus = [
      "pending",
      "paid",
      "failed",
      "refunded"
    ];

    if (!Number.isInteger(paymentID) || paymentID <= 0) {
      return res.status(400).json({
        message: "รหัสการชำระเงินไม่ถูกต้อง"
      });
    }

    if (!allowedStatus.includes(paymentStatus)) {
      return res.status(400).json({
        message: "สถานะการชำระเงินไม่ถูกต้อง"
      });
    }

    const payment = await prisma.payment.findUnique({
      where: { paymentID }
    });

    if (!payment) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลการชำระเงิน"
      });
    }

    // อัปเดต Payment และ Orders พร้อมกัน
    const updatedPayment = await prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { paymentID },
        data: {
          paymentStatus,
          paymentDate: new Date()
        }
      });

      if (paymentStatus === "paid") {
        await tx.orders.update({
          where: {
            orderID: payment.orderID
          },
          data: {
            orderStatus: "paid"
          }
        });
      }

      return updated;
    });

    res.json({
      message: "อัปเดตสถานะการชำระเงินสำเร็จ",
      payment: updatedPayment
    });

  } catch (error) {
    console.error("Update payment error:", error);

    res.status(500).json({
      message: "ไม่สามารถอัปเดตสถานะการชำระเงินได้"
    });
  }
};
