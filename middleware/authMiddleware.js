
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

// ตรวจสอบ Token
export const authCheck = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "กรุณาเข้าสู่ระบบ"
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await prisma.user.findUnique({
      where: {
        userID: decoded.userID
      },
      select: {
        userID: true,
        username: true,
        email: true,
        role: true
      }
    });

    if (!user) {
      return res.status(401).json({
        message: "ไม่พบผู้ใช้งาน"
      });
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Token ไม่ถูกต้องหรือหมดอายุ"
    });
  }
};


// ตรวจสอบสิทธิ์ Admin
export const adminCheck = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({
        message: "ไม่มีสิทธิ์เข้าถึง เฉพาะ Admin เท่านั้น"
      });
    }

    const admin = await prisma.admin.findUnique({
      where: {
        userID: req.user.userID
      }
    });

    if (!admin) {
      return res.status(403).json({
        message: "ไม่พบข้อมูลผู้ดูแลระบบ"
      });
    }

    next();

  } catch (error) {
    console.error("Admin middleware error:", error);

    res.status(500).json({
      message: "ตรวจสอบสิทธิ์ Admin ไม่สำเร็จ"
    });
  }
};


// ตรวจสอบสิทธิ์ Seller
export const sellerCheck = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "seller") {
      return res.status(403).json({
        message: "ไม่มีสิทธิ์เข้าถึง เฉพาะ Seller เท่านั้น"
      });
    }

    const seller = await prisma.seller.findUnique({
      where: {
        userID: req.user.userID
      }
    });

    if (!seller) {
      return res.status(403).json({
        message: "ไม่พบข้อมูลผู้ขาย"
      });
    }

    req.seller = seller;
    next();

  } catch (error) {
    console.error("Seller middleware error:", error);

    res.status(500).json({
      message: "ตรวจสอบสิทธิ์ Seller ไม่สำเร็จ"
    });
  }
};
