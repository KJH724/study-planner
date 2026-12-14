function isValidStudy(subject, content, date) {
  return Boolean(
    subject.trim() &&
    content.trim() &&
    date
  );
}

function isValidMemo(memo) {
  return Boolean(memo.trim());
}

export {
  isValidStudy,
  isValidMemo
};