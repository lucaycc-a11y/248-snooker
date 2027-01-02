const hongKongYear = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Hong_Kong',
  year: 'numeric',
})

export function copyrightYear(now = new Date()) {
  return hongKongYear.format(now)
}

export function copyrightNotice(now = new Date()) {
  return `© ${copyrightYear(now)} SPACE8. All rights reserved.`
}
