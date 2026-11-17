export const download = (fileName: string, text: string) => {
  downloadUrl(fileName, `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`);
};

export const downloadBlob = (fileName: string, blob: Blob) => {
  downloadUrl(fileName, URL.createObjectURL(blob));
};

export const downloadUrl = (fileName: string, url: string) => {
  const element = document.createElement('a');
  element.setAttribute('href', url);
  element.setAttribute('download', fileName);

  element.style.display = 'none';
  document.body.appendChild(element);

  element.click();

  document.body.removeChild(element);
};
