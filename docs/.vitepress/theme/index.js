import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-after': () =>
        h('p', { style: 'margin-top:32px;font-size:14px;color:var(--vp-c-text-2)' }, "Tác giả: Martin Kleppmann. Nội dung thuộc về tác giả; bản web chuyển từ PDF. Bản đọc riêng, không công khai.")
    })
}
