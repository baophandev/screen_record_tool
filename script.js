const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const videoPlayback = document.getElementById("videoPlayback");
const downloadLink = document.getElementById("downloadLink");

let mediaRecorder;
let recordedChunks = [];
let mediaStream;

// === Sự kiện khi nhấn nút "Bắt đầu quay" ===
startBtn.addEventListener("click", async () => {
  recordedChunks = [];
  downloadLink.style.display = "none";
  videoPlayback.removeAttribute("src");

  try {
    // --- THAY ĐỔI 1: Yêu cầu tốc độ khung hình cao hơn ---
    mediaStream = await navigator.mediaDevices.getDisplayMedia({
      video: {
        frameRate: { ideal: 30, max: 60 }, // Ưu tiên 30fps, tối đa 60fps
      },
      audio: true,
    });

    startBtn.disabled = true;
    stopBtn.disabled = false;

    // --- KIỂM TRA MỚI: Đảm bảo có âm thanh ---
    const audioTracks = mediaStream.getAudioTracks();
    if (audioTracks.length === 0) {
      // Người dùng quên tích chọn "Share audio" hoặc hệ thống không hỗ trợ
      alert("CẢNH BÁO: Không tìm thấy âm thanh! Hãy chắc chắn bạn đã tích vào ô 'Chia sẻ âm thanh của tab' (Share tab audio) trong cửa sổ chọn.");
      // Tùy chọn: Có thể dừng quay ngay nếu yêu cầu bắt buộc phải có tiếng
      // mediaStream.getTracks().forEach(track => track.stop());
      // return; 
      // Ở đây tôi chỉ cảnh báo để bạn biết.
    }


    // --- THAY ĐỔI 2: Thiết lập chất lượng ghi cao hơn ---
    const options = {
      mimeType: "video/webm; codecs=vp9", // Sử dụng codec VP9 hiệu quả hơn
      videoBitsPerSecond: 3000000, // Tăng bitrate lên 3 Mbps (3,000,000 bps)
    };

    // Kiểm tra xem trình duyệt có hỗ trợ các tùy chọn này không
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
      console.warn(`${options.mimeType} không được hỗ trợ. Sử dụng mặc định.`);
      // Nếu không hỗ trợ, dùng cài đặt mặc định
      mediaRecorder = new MediaRecorder(mediaStream);
    } else {
      mediaRecorder = new MediaRecorder(mediaStream, options);
    }

    mediaRecorder.start();

    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    });

    mediaRecorder.addEventListener("stop", () => {
      mediaStream.getTracks().forEach((track) => track.stop());

      const videoBlob = new Blob(recordedChunks, {
        type: "video/webm",
      });

      const videoUrl = URL.createObjectURL(videoBlob);
      videoPlayback.src = videoUrl;

      downloadLink.href = videoUrl;
      downloadLink.download = "ban-quay-man-hinh-hd.webm"; // Đổi tên file để phân biệt
      downloadLink.style.display = "block";
    });
  } catch (error) {
    console.error("Lỗi khi bắt đầu quay:", error);
    alert("Bạn đã từ chối quyền hoặc có lỗi xảy ra. Vui lòng thử lại.");
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }
});

// === Sự kiện khi nhấn nút "Dừng quay" ===
stopBtn.addEventListener("click", () => {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }
});
