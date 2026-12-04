
import prisma from "../config/prisma.js";

// เพิ่มประวัติการวิเคราะห์ AI
export const createAnalysis = async (req, res) => {
  try {
    const { analysisType, imageUrl, result } = req.body;

    if (!analysisType || typeof analysisType !== "string") {
      return res.status(400).json({
        message: "กรุณาระบุประเภทการวิเคราะห์"
      });
    }

    if (
      (imageUrl !== undefined && imageUrl !== null &&
        typeof imageUrl !== "string") ||
      (result !== undefined && result !== null &&
        typeof result !== "string")
    ) {
      return res.status(400).json({
        message: "รูปแบบข้อมูลไม่ถูกต้อง"
      });
    }

    const analysis = await prisma.aI_Analysis.create({
      data: {
        userID: req.user.userID,
        analysisType: analysisType.trim(),
        imageUrl: imageUrl?.trim() || null,
        result: result?.trim() || null
      }
    });

    return res.status(201).json({
      message: "บันทึกผลการวิเคราะห์สำเร็จ",
      data: analysis
    });
  } catch (error) {
    console.error("Create AI Analysis Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถบันทึกผลการวิเคราะห์ได้"
    });
  }
};

// ดึงประวัติการวิเคราะห์ทั้งหมดของผู้ใช้
export const getAnalyses = async (req, res) => {
  try {
    const analyses = await prisma.aI_Analysis.findMany({
      where: {
        userID: req.user.userID
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงประวัติการวิเคราะห์สำเร็จ",
      data: analyses
    });
  } catch (error) {
    console.error("Get AI Analyses Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงประวัติการวิเคราะห์ได้"
    });
  }
};

// ดึงผลการวิเคราะห์ตาม ID
export const getAnalysisById = async (req, res) => {
  try {
    const analysisID = Number(req.params.id);

    if (!Number.isInteger(analysisID) || analysisID <= 0) {
      return res.status(400).json({
        message: "analysisID ไม่ถูกต้อง"
      });
    }

    const analysis = await prisma.aI_Analysis.findFirst({
      where: {
        analysisID,
        userID: req.user.userID
      }
    });

    if (!analysis) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลการวิเคราะห์"
      });
    }

    return res.status(200).json({
      message: "ดึงผลการวิเคราะห์สำเร็จ",
      data: analysis
    });
  } catch (error) {
    console.error("Get AI Analysis Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงผลการวิเคราะห์ได้"
    });
  }
};

// ลบประวัติการวิเคราะห์
export const deleteAnalysis = async (req, res) => {
  try {
    const analysisID = Number(req.params.id);

    if (!Number.isInteger(analysisID) || analysisID <= 0) {
      return res.status(400).json({
        message: "analysisID ไม่ถูกต้อง"
      });
    }

    const analysis = await prisma.aI_Analysis.findFirst({
      where: {
        analysisID,
        userID: req.user.userID
      }
    });

    if (!analysis) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลการวิเคราะห์"
      });
    }

    await prisma.aI_Analysis.delete({
      where: {
        analysisID
      }
    });

    return res.status(200).json({
      message: "ลบประวัติการวิเคราะห์สำเร็จ"
    });
  } catch (error) {
    console.error("Delete AI Analysis Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถลบประวัติการวิเคราะห์ได้"
    });
  }
};
