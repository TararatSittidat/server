
import prisma from "../config/prisma.js";

// สร้างการแจ้งเตือน
export const createNotification = async (req, res) => {
  try {
    const { userID, title, message } = req.body;

    const id = Number(userID);

    if (!Number.isInteger(id) || id <= 0 || !title || !message) {
      return res.status(400).json({
        message: "กรุณากรอก userID, title และ message ให้ครบถ้วน"
      });
    }

    const user = await prisma.user.findUnique({
      where: { userID: id }
    });

    if (!user) {
      return res.status(404).json({
        message: "ไม่พบสมาชิก"
      });
    }

    const notification = await prisma.notification.create({
      data: {
        userID: id,
        title: title.trim(),
        message: message.trim()
      }
    });

    res.status(201).json({
      message: "สร้างการแจ้งเตือนสำเร็จ",
      notification
    });

  } catch (error) {
    console.error("Create notification error:", error);

    res.status(500).json({
      message: "ไม่สามารถสร้างการแจ้งเตือนได้"
    });
  }
};


// ดูการแจ้งเตือนของตัวเอง
export const getMyNotifications = async (req, res) => {
  try {
    const userID = req.user.userID;

    const notifications = await prisma.notification.findMany({
      where: { userID },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json({
      message: "แสดงการแจ้งเตือนสำเร็จ",
      notifications,
      unreadCount: notifications.filter(
        (item) => !item.isRead
      ).length
    });

  } catch (error) {
    console.error("Get notifications error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงการแจ้งเตือนได้"
    });
  }
};


// ดูการแจ้งเตือนรายการเดียว
export const getNotificationById = async (req, res) => {
  try {
    const userID = req.user.userID;
    const notificationID = Number(req.params.id);

    if (!Number.isInteger(notificationID) || notificationID <= 0) {
      return res.status(400).json({
        message: "รหัสการแจ้งเตือนไม่ถูกต้อง"
      });
    }

    const notification = await prisma.notification.findFirst({
      where: {
        notificationID,
        userID
      }
    });

    if (!notification) {
      return res.status(404).json({
        message: "ไม่พบการแจ้งเตือน"
      });
    }

    res.json({
      message: "แสดงการแจ้งเตือนสำเร็จ",
      notification
    });

  } catch (error) {
    console.error("Get notification error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงการแจ้งเตือนได้"
    });
  }
};


// ทำเครื่องหมายว่าอ่านแล้ว
export const markAsRead = async (req, res) => {
  try {
    const userID = req.user.userID;
    const notificationID = Number(req.params.id);

    if (!Number.isInteger(notificationID) || notificationID <= 0) {
      return res.status(400).json({
        message: "รหัสการแจ้งเตือนไม่ถูกต้อง"
      });
    }

    const result = await prisma.notification.updateMany({
      where: {
        notificationID,
        userID
      },
      data: {
        isRead: true
      }
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "ไม่พบการแจ้งเตือน"
      });
    }

    res.json({
      message: "เปลี่ยนสถานะเป็นอ่านแล้วสำเร็จ"
    });

  } catch (error) {
    console.error("Mark notification error:", error);

    res.status(500).json({
      message: "ไม่สามารถเปลี่ยนสถานะการแจ้งเตือนได้"
    });
  }
};


// อ่านการแจ้งเตือนทั้งหมด
export const markAllAsRead = async (req, res) => {
  try {
    const userID = req.user.userID;

    await prisma.notification.updateMany({
      where: {
        userID,
        isRead: false
      },
      data: {
        isRead: true
      }
    });

    res.json({
      message: "อ่านการแจ้งเตือนทั้งหมดแล้ว"
    });

  } catch (error) {
    console.error("Mark all notifications error:", error);

    res.status(500).json({
      message: "ไม่สามารถอ่านการแจ้งเตือนทั้งหมดได้"
    });
  }
};


// ลบการแจ้งเตือน
export const deleteNotification = async (req, res) => {
  try {
    const userID = req.user.userID;
    const notificationID = Number(req.params.id);

    if (!Number.isInteger(notificationID) || notificationID <= 0) {
      return res.status(400).json({
        message: "รหัสการแจ้งเตือนไม่ถูกต้อง"
      });
    }

    const result = await prisma.notification.deleteMany({
      where: {
        notificationID,
        userID
      }
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "ไม่พบการแจ้งเตือน"
      });
    }

    res.json({
      message: "ลบการแจ้งเตือนสำเร็จ"
    });

  } catch (error) {
    console.error("Delete notification error:", error);

    res.status(500).json({
      message: "ไม่สามารถลบการแจ้งเตือนได้"
    });
  }
};
