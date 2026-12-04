
import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// สมัครสมาชิก
export const register = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      fullname,
      phone
    } = req.body;

    if (!username || !email || !password || !fullname) {
      return res.status(400).json({
        message: "กรุณากรอกข้อมูลให้ครบ"
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({
        message: "อีเมลนี้ถูกใช้งานแล้ว"
      });
    }

    if (typeof password !== "string" || password.length < 8) {
  return res.status(400).json({
    message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"
  });
}

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        fullname,
        phone,
        role: "user"
      },
      select: {
        userID: true,
        username: true,
        email: true,
        fullname: true,
        phone: true,
        role: true
      }
    });

    return res.status(201).json({
      message: "สมัครสมาชิกสำเร็จ",
      user
    });

  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      message: "เกิดข้อผิดพลาดในการสมัครสมาชิก"
    });
  }
};


// เข้าสู่ระบบ
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "กรุณากรอกอีเมลและรหัสผ่าน"
      });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
      });
    }

     if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing");

  return res.status(500).json({
    message: "ระบบยังไม่ได้ตั้งค่า JWT_SECRET"
  });
}

    const token = jwt.sign(
      {
        userID: user.userID,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
        algorithm: "HS256"
      }
    );

    return res.json({
      message: "เข้าสู่ระบบสำเร็จ",
      token,
      user: {
        userID: user.userID,
        username: user.username,
        email: user.email,
        fullname: user.fullname,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "เกิดข้อผิดพลาดในการเข้าสู่ระบบ"
    });
  }
};


// ข้อมูล User ปัจจุบัน
export const currentUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        userID: req.user.userID
      },
      select: {
        userID: true,
        username: true,
        email: true,
        fullname: true,
        phone: true,
        profileImg: true,
        role: true
      }
    });

    if (!user) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลผู้ใช้งาน"
      });
    }

    return res.json({
      message: "ดึงข้อมูลผู้ใช้งานสำเร็จ",
      user
    });

  } catch (error) {
    console.error("Current User Error:", error);

    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลผู้ใช้งานได้"
    });
  }
};


// ข้อมูล Admin ปัจจุบัน
export const currentAdmin = async (req, res) => {
  try {
    const admin = await prisma.admin.findUnique({
      where: {
        userID: req.user.userID
      },
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            email: true,
            fullname: true,
            phone: true,
            profileImg: true,
            role: true
          }
        }
      }
    });

    if (!admin) {
      return res.status(404).json({
        message: "ไม่พบข้อมูล Admin"
      });
    }

    return res.json({
      message: "ดึงข้อมูล Admin สำเร็จ",
      admin
    });

  } catch (error) {
    console.error("Current Admin Error:", error);

    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูล Admin ได้"
    });
  }
};


export const currentSeller = async (req, res) => {
  try {
    const seller = await prisma.seller.findUnique({
      where: {
        userID: req.user.userID
      },
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            email: true,
            fullname: true,
            phone: true,
            profileImg: true,
            role: true
          }
        }
      }
    });

    if (!seller) {
      return res.status(404).json({
        message: "ไม่พบข้อมูล Seller"
      });
    }

    return res.json({
      message: "ดึงข้อมูล Seller สำเร็จ",
      seller
    });

  } catch (error) {
    console.error("Current Seller Error:", error);

    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูล Seller ได้"
    });
  }
};


// ออกจากระบบ
export const logout = async (req, res) => {
    return res.json({
        message: "ออกจากระบบสำเร็จ กรุณาลบ Token ออกจากฝั่ง Client"
    });
};

// ลืมรหัสผ่าน
export const forgotPassword = async (req, res) => {
    return res.status(501).json({
        message: "ระบบลืมรหัสผ่านยังไม่เปิดใช้งาน"
    });
};

// ตั้งรหัสผ่านใหม่
export const resetPassword = async (req, res) => {
    return res.status(501).json({
        message: "ระบบตั้งรหัสผ่านใหม่ยังไม่เปิดใช้งาน"
    });
};
