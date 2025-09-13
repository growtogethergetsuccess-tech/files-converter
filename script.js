const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const formatSelect = document.getElementById("formatSelect");
const convertBtn = document.getElementById("convertBtn");
const downloadLink = document.getElementById("downloadLink");
const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");
const previewContainer = document.getElementById("previewContainer");
const filePreview = document.getElementById("filePreview");

let selectedFile = null;

// Drag & Drop
dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.style.borderColor = "#4caf50"; });
dropZone.addEventListener("dragleave", () => { dropZone.style.borderColor = "#888"; });
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.style.borderColor = "#888";
  selectedFile = e.dataTransfer.files[0];
  dropZone.querySelector("p").textContent = selectedFile.name;
});

// File input
fileInput.addEventListener("change", () => {
  selectedFile = fileInput.files[0];
  dropZone.querySelector("p").textContent = selectedFile.name;
});

// Convert
convertBtn.addEventListener("click", async () => {
  if (!selectedFile) { alert("Please select a file!"); return; }

  const acceptedTypes = formatSelect.selectedOptions[0].dataset.accept.split(",");
  if (!acceptedTypes.some(ext => selectedFile.name.endsWith(ext))) {
    alert(`Invalid file type. Expected: ${acceptedTypes.join(", ")}`);
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile);
  formData.append("format", formatSelect.value);

  convertBtn.disabled = true;
  convertBtn.textContent = "Converting...";
  progressContainer.style.display = "block";
  progressBar.style.width = "0%";
  previewContainer.style.display = "none";
  downloadLink.style.display = "none";

  try {
    const response = await fetch("/.netlify/functions/convert", { method: "POST", body: formData });
    if (!response.ok) throw new Error("Conversion failed");

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const format = formatSelect.value.split("/")[1];
    if (format === "pdf" || format === "jpg") {
      filePreview.src = url;
      previewContainer.style.display = "block";
    }

    downloadLink.href = url;
    downloadLink.download = `converted_${selectedFile.name}`;
    downloadLink.style.display = "block";

    progressBar.style.width = "100%";
  } catch (err) {
    alert(err.message);
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = "Convert";
  }
});
