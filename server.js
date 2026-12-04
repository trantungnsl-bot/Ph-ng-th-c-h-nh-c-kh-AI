const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "18mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "Máy chủ chưa được cấu hình OPENAI_API_KEY. Giáo viên cần thêm API key trong phần Environment của máy chủ."
      });
    }

    const { images, productName, gradeLevel, groupName } = req.body || {};
    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: "Vui lòng gửi ít nhất một ảnh sản phẩm." });
    }
    if (images.length > 4) {
      return res.status(400).json({ error: "Mỗi lượt chỉ phân tích tối đa 4 ảnh." });
    }
    for (const image of images) {
      if (typeof image !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) {
        return res.status(400).json({ error: "Định dạng ảnh không hợp lệ. Hãy dùng JPG, PNG hoặc WEBP." });
      }
    }

    const prompt = `Bạn là trợ giảng Công nghệ công nghiệp lớp 10, chuyên về cơ khí. Phân tích sản phẩm học sinh chụp.
Tên học sinh khai báo: ${productName || "Chưa xác định"}.
Nhóm: ${groupName || "Chưa ghi"}.
Đối tượng: ${gradeLevel || "Học sinh lớp 10"}.

Trả về DUY NHẤT JSON hợp lệ theo cấu trúc:
{
 "productName":"...",
 "purpose":"...",
 "visualObservations":["..."],
 "material":{"likely":"...","reasons":["..."],"verification":"..."},
 "components":[{"name":"...","function":"...","observation":"..."}],
 "process":[{"step":1,"name":"...","description":"...","tools":["..."],"safety":"..."}],
 "qualityChecks":["..."],
 "safetyNotes":["..."],
 "uncertainties":["..."],
 "conclusion":"..."
}
Yêu cầu:
- Không khẳng định chắc chắn mác thép, hợp kim, thành phần hoặc kích thước chỉ từ ảnh.
- Chỉ đề xuất các công đoạn phù hợp với sản phẩm; phân biệt quan sát được và suy luận.
- Quy trình có trình tự hợp lý: chọn vật liệu/phôi, đo-vạch dấu, cắt, tạo hình/uốn, khoan/đột nếu cần, liên kết nếu cần, làm sạch ba via, xử lý bề mặt, lắp ráp và kiểm tra.
- Không bắt buộc phải có tất cả công đoạn trên; bỏ công đoạn không phù hợp.
- Dùng từ ngữ dễ hiểu với học sinh lớp 10.
- Nêu rõ các điểm cần kiểm chứng thực tế và an toàn khi thao tác máy.
- Nếu ảnh không đủ rõ, ghi vào uncertainties.`;

    const content = [{ type: "text", text: prompt }];
    for (const dataUrl of images) {
      content.push({ type: "image_url", image_url: { url: dataUrl, detail: "high" } });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Bạn phân tích sản phẩm cơ khí cho mục đích giáo dục. Trả về JSON hợp lệ, trung thực về giới hạn nhận diện ảnh." },
          { role: "user", content }
        ]
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: payload.error?.message || "Dịch vụ AI chưa phản hồi thành công."
      });
    }
    const raw = payload.choices?.[0]?.message?.content;
    if (!raw) return res.status(502).json({ error: "AI không trả về kết quả." });
    let analysis;
    try { analysis = JSON.parse(raw); }
    catch { return res.status(502).json({ error: "Kết quả AI không đúng định dạng. Vui lòng thử lại." }); }

    res.json({ analysis, model: process.env.OPENAI_MODEL || "gpt-4.1-mini" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Có lỗi máy chủ khi phân tích ảnh. Vui lòng thử lại." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`AI Co Khi 10 is running on port ${PORT}`));
