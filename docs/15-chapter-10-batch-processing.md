---
title: "CHAPTER 10 Batch Processing"
---

# CHAPTER 10 Batch Processing

*Một hệ thống không thể thành công nếu nó bị ảnh hưởng quá mạnh bởi một cá nhân. Sau* *khi thiết kế ban đầu hoàn chỉnh và khá chắc chắn, thử nghiệm thực sự sẽ bắt đầu khi* *những người có nhiều quan điểm khác nhau thực hiện thử nghiệm của riêng mình.*

—Donald Knuth

Trong hai phần đầu của cuốn sách này, chúng ta đã nói rất nhiều về *yêu cầu* và *truy* *vấn* cũng như *phản hồi* hoặc *kết quả* tương ứng. Kiểu xử lý dữ liệu này được áp dụng trong nhiều hệ thống dữ liệu hiện đại: bạn yêu cầu điều gì đó hoặc gửi hướng dẫn và một thời gian sau, hệ thống (hy vọng) sẽ đưa ra câu trả lời cho bạn.  Cơ sở dữ liệu, bộ nhớ đệm, chỉ mục tìm kiếm, máy chủ web và nhiều hệ thống khác hoạt động theo cách này. Trong các hệ thống *trực tuyến* như vậy, cho dù đó là trình duyệt web yêu cầu một trang hay dịch vụ gọi API từ xa, chúng tôi thường giả định rằng yêu cầu được kích hoạt bởi người dùng và người dùng đang chờ phản hồi. Họ không phải đợi quá lâu, vì vậy chúng tôi rất chú ý đến *thời gian phản hồi* của các hệ thống này (xem “Mô tả hiệu suất” trên trang 13).

Web và số lượng API dựa trên HTTP/REST ngày càng tăng đã làm cho kiểu tương tác yêu cầu/phản hồi trở nên phổ biến đến mức người ta dễ dàng coi đó là điều hiển nhiên. Nhưng chúng ta nên nhớ rằng đó không phải là cách duy nhất để xây dựng hệ thống và các phương pháp tiếp cận khác cũng có giá trị riêng. Hãy phân biệt ba loại hệ thống khác nhau: *Dịch vụ (hệ thống trực tuyến)*

Một dịch vụ chờ yêu cầu hoặc hướng dẫn từ khách hàng đến. Khi nhận được, dịch vụ sẽ cố gắng xử lý nó nhanh nhất có thể và gửi phản hồi lại. Thời gian phản hồi thường là thước đo chính về hiệu suất của dịch vụ và tính khả dụng thường rất quan trọng (nếu khách hàng không thể kết nối với dịch vụ, người dùng có thể sẽ nhận được thông báo lỗi).

*Hệ thống xử lý hàng loạt (hệ thống ngoại tuyến)*

Hệ thống xử lý hàng loạt lấy một lượng lớn dữ liệu đầu vào, chạy một *công việc* để xử lý dữ liệu đó và tạo ra một số dữ liệu đầu ra.  Công việc thường mất một khoảng thời gian (từ vài phút đến vài ngày), do đó thường không có người dùng chờ công việc kết thúc. Thay vào đó, các công việc hàng loạt thường được lên lịch để chạy định kỳ (ví dụ: mỗi ngày một lần).  Thước đo hiệu suất chính của một công việc hàng loạt thường là  *thông lượng* (thời gian cần thiết để xử lý một tập dữ liệu đầu vào có kích thước nhất định). Chúng ta thảo luận về xử lý hàng loạt trong chương này. *Hệ thống xử lý luồng (hệ thống gần thời gian thực)*

Xử lý luồng nằm ở đâu đó giữa xử lý trực tuyến và xử lý ngoại tuyến/theo đợt (vì vậy đôi khi nó được gọi là xử lý  *gần thời gian thực* hoặc  *gần tuyến*).  Giống như một hệ thống xử lý hàng loạt, bộ xử lý luồng tiêu thụ đầu vào và tạo ra đầu ra (thay vì đáp ứng các yêu cầu). Tuy nhiên, công việc truyền phát sẽ hoạt động dựa trên các sự kiện ngay sau khi chúng xảy ra, trong khi công việc hàng loạt sẽ hoạt động trên một tập hợp dữ liệu đầu vào cố định. Sự khác biệt này cho phép các hệ thống xử lý luồng có độ trễ thấp hơn các hệ thống hàng loạt tương đương.  Khi xử lý luồng được xây dựng dựa trên xử lý hàng loạt, chúng ta sẽ thảo luận về nó trong Chương 11. Như chúng ta sẽ thấy trong chương này, xử lý hàng loạt là một khối xây dựng quan trọng trong nỗ lực xây dựng các ứng dụng đáng tin cậy, có thể mở rộng và có thể bảo trì.  Ví dụ, Map- Giảm, một thuật toán xử lý hàng loạt được xuất bản năm 2004 \[1\], được (có lẽ là quá nhiệt tình) được gọi là “thuật toán giúp Google có thể mở rộng quy mô một cách ồ ạt” \[2\]. Sau đó, nó đã được triển khai trong nhiều hệ thống dữ liệu nguồn mở khác nhau, bao gồm Hadoop, CouchDB và MongoDB.

MapReduce là một mô hình lập trình cấp độ khá thấp so với các hệ thống xử lý song song đã được phát triển cho kho dữ liệu nhiều năm trước \[3, 4\], nhưng đó là một bước tiến quan trọng về quy mô xử lý có thể đạt được trên phần cứng thông thường. Mặc dù tầm quan trọng của MapReduce hiện đang giảm dần \[5\], nhưng nó vẫn đáng để hiểu vì nó cung cấp một bức tranh rõ ràng về lý do và cách thức xử lý hàng loạt lại hữu ích.

Trên thực tế, xử lý hàng loạt là một hình thức tính toán rất cũ. Rất lâu trước khi các máy tính kỹ thuật số có thể lập trình được phát minh, các máy lập bảng thẻ đục lỗ—chẳng hạn như máy Hollerith được sử dụng trong Cuộc điều tra dân số Hoa Kỳ năm 1890 \[6\]—đã triển khai một hình thức xử lý hàng loạt bán cơ giới hóa để tính toán số liệu thống kê tổng hợp từ các đầu vào lớn. Và Map-Giảm có sự tương đồng kỳ lạ với các máy phân loại thẻ cơ điện của IBM được sử dụng rộng rãi để xử lý dữ liệu kinh doanh trong những năm 1940 và 1950 \[7\]. Như thường lệ, lịch sử có xu hướng lặp lại. Trong chương này, chúng ta sẽ xem xét MapReduce và một số thuật toán và khung xử lý hàng loạt khác, đồng thời khám phá cách chúng được sử dụng trong các hệ thống dữ liệu hiện đại. Nhưng trước tiên, để bắt đầu, chúng ta sẽ xem xét việc xử lý dữ liệu bằng các công cụ Unix tiêu chuẩn. Ngay cả khi bạn đã quen thuộc với chúng, một lời nhắc nhở về triết lý Unix vẫn đáng giá.

đồng thời bởi vì những ý tưởng và bài học từ Unix được chuyển sang các hệ thống dữ liệu phân tán không đồng nhất, quy mô lớn.

## Xử lý hàng loạt bằng công cụ Unix

Hãy bắt đầu với một ví dụ đơn giản. Giả sử bạn có một máy chủ web nối thêm một dòng vào tệp nhật ký mỗi khi nó phục vụ một yêu cầu. Ví dụ: sử dụng định dạng nhật ký truy cập mặc định nginx, một dòng của nhật ký có thể trông như thế này:

```
216.58.210.78 - - [27/Feb/2015:17:55:11 +0000] "GET /css/typography.css HTTP/1.1"
200 3377 "http://martin.kleppmann.com/" "Mozilla/5.0 (Macintosh; Intel Mac OS X
10_9_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/40.0.2214.115
Safari/537.36"
```

(Đó thực sự là một dòng;  ở đây nó chỉ được chia thành nhiều dòng để dễ đọc.) Có rất nhiều thông tin trong dòng đó. Để diễn giải nó, bạn cần xem định nghĩa của định dạng nhật ký như sau:

```
$remote_addr - $remote_user [$time_local] "$request"
$status $body_bytes_sent "$http_referer" "$http_user_agent"
```

Vì vậy, một dòng nhật ký này cho biết rằng vào ngày 27 tháng 2 năm 2015, lúc 17:55:11 UTC, máy chủ đã nhận được yêu cầu về tệp  */css/typography.css* từ địa chỉ IP máy khách 216.58.210.78.  Người dùng chưa được xác thực nên `$remote_user` được đặt thành dấu gạch nối (`-`).  Trạng thái phản hồi là 200 (tức là yêu cầu đã thành công) và phản hồi có kích thước 3.377 byte.  Trình duyệt web là Chrome 40 và nó đã tải tệp vì nó được tham chiếu trong trang tại URL *http://martin.kleppmann.com/*.

**Phân tích nhật ký đơn giản** Nhiều công cụ khác nhau có thể lấy các tệp nhật ký này và tạo ra các báo cáo đẹp mắt về lưu lượng truy cập trang web của bạn, nhưng để luyện tập, hãy xây dựng tệp nhật ký của riêng chúng tôi bằng cách sử dụng các công cụ Unix cơ bản.  Ví dụ: giả sử bạn muốn tìm năm trang phổ biến nhất trên trang web của mình. Bạn có thể thực hiện việc này trong shell Unix như sau:i

```
cat /var/log/nginx/access.log |
  awk '{print $7}' |
  sort             |
  uniq -c          |
  sort -r -n       |
  head -n 5
```

Đọc tệp nhật ký.

i. Some people love to point out that `cat` is unnecessary here, as the input file could be given directly as an argument to `awk`. However, the linear pipeline is more apparent when written like this.

**Batch Processing with Unix Tools** **|** **391**

Chia mỗi dòng thành các trường bằng khoảng trắng và chỉ xuất ra trường thứ bảy như vậy từ mỗi dòng, đây chính là URL được yêu cầu. Trong dòng ví dụ của chúng tôi, URL yêu cầu này là */css/typography.css*.

Theo thứ tự bảng chữ cái `sort` danh sách các URL được yêu cầu. Nếu một số URL đã được yêu cầu *n* lần thì sau khi sắp xếp, tệp sẽ chứa cùng một URL được lặp lại *n* lần liên tiếp.

Lệnh `uniq` lọc ra các dòng lặp lại trong đầu vào của nó bằng cách kiểm tra xem hai dòng liền kề có giống nhau hay không. Tùy chọn `-c` yêu cầu nó xuất ra một bộ đếm: đối với mỗi URL riêng biệt, nó sẽ báo cáo số lần URL đó xuất hiện trong đầu vào. `sort` thứ hai sắp xếp theo số (`-n`) ở đầu mỗi dòng, tức là số lần URL được yêu cầu.  Sau đó, nó trả về kết quả theo thứ tự ngược lại (`-r`), tức là với số lớn nhất đứng đầu.

Cuối cùng, `head` chỉ xuất ra năm dòng đầu tiên (`-n 5`) của dữ liệu đầu vào và loại bỏ phần còn lại.

Đầu ra của chuỗi lệnh đó trông giống như thế này:

```
4189 /favicon.ico
3631 /2013/05/24/improving-security-of-ssh-private-keys.html
2124 /2012/12/05/schema-evolution-in-avro-protocol-buffers-thrift.html
1369 /
 915 /css/typography.css
```

Mặc dù dòng lệnh trước đó có vẻ hơi khó hiểu nếu bạn không quen với các công cụ Unix nhưng nó cực kỳ mạnh mẽ.  Nó sẽ xử lý hàng gigabyte tệp nhật ký chỉ trong vài giây và bạn có thể dễ dàng sửa đổi phân tích cho phù hợp với nhu cầu của mình.  Ví dụ: nếu bạn muốn bỏ qua các tệp CSS khỏi báo cáo, hãy thay đổi đối số `awk` thành `'$7 !~ /\.css$/ {print $7}'`. Nếu bạn muốn đếm các địa chỉ IP khách hàng hàng đầu thay vì các trang hàng đầu, hãy thay đổi đối số `awk` thành `'{print $1}'`. Và vân vân. Chúng ta không có chỗ trong cuốn sách này để khám phá chi tiết các công cụ Unix, nhưng chúng rất đáng để tìm hiểu.  Đáng ngạc nhiên là nhiều phân tích dữ liệu có thể được thực hiện trong vài phút bằng cách sử dụng một số kết hợp `awk`, `sed`, `grep`, `sort`, `uniq` và `xargs` và chúng hoạt động tốt một cách đáng ngạc nhiên \[8\].

### Chuỗi lệnh so với chương trình tùy chỉnh

Thay vì chuỗi lệnh Unix, bạn có thể viết một chương trình đơn giản để thực hiện điều tương tự. Ví dụ: trong Ruby, nó có thể trông giống như thế này:

```
counts = Hash.new(0)
```

```
File.open('/var/log/nginx/access.log') do |file|
  file.each do |line|
    url = line.split[6]
    counts[url] += 1
  end
end
```

```
top5 = counts.map{|url, count| [count, url] }.sort.reverse[0...5]
top5.each{|count, url| puts "#{count} #{url}" }
```

`counts`là một bảng băm lưu giữ bộ đếm số lần chúng tôi đã xem từng URL. Bộ đếm mặc định bằng 0.

Từ mỗi dòng của nhật ký, chúng tôi lấy URL làm trường được phân tách bằng khoảng trắng thứ bảy (chỉ mục mảng ở đây là 6 vì mảng của Ruby không được lập chỉ mục). Tăng bộ đếm cho URL trong dòng hiện tại của nhật ký.

Sắp xếp nội dung bảng băm theo giá trị bộ đếm (giảm dần) và lấy năm mục đầu tiên.

In ra năm mục hàng đầu.

Chương trình này không ngắn gọn như chuỗi hệ thống Unix, nhưng nó khá dễ đọc và bạn thích cái nào trong hai cái một phần là vấn đề sở thích. Tuy nhiên, bên cạnh những khác biệt bề ngoài về mặt cú pháp giữa hai loại, còn có sự khác biệt lớn trong luồng thực thi, điều này sẽ trở nên rõ ràng nếu bạn chạy phân tích này trên một tệp lớn.

### Sắp xếp so với tổng hợp trong bộ nhớ

Tập lệnh Ruby giữ một bảng băm các URL trong bộ nhớ, trong đó mỗi URL được ánh xạ tới số lần nó được nhìn thấy.  Ví dụ về đường dẫn Unix không có bảng băm như vậy mà thay vào đó dựa vào việc sắp xếp danh sách các URL trong đó nhiều lần xuất hiện của cùng một URL chỉ được lặp lại.

Cách tiếp cận nào tốt hơn? Nó phụ thuộc vào số lượng URL khác nhau mà bạn có. Đối với hầu hết các trang web vừa và nhỏ, bạn có thể chứa tất cả các URL riêng biệt và bộ đếm cho mỗi URL trong (giả sử) 1 GB bộ nhớ. Trong ví dụ này, *tập làm việc* của công việc (dung lượng bộ nhớ mà công việc cần truy cập ngẫu nhiên) chỉ phụ thuộc vào số lượng URL riêng biệt: nếu có một triệu mục nhật ký cho một URL duy nhất thì khoảng trống cần thiết trong bảng băm vẫn chỉ là một URL cộng với kích thước của bộ đếm.  Nếu bộ làm việc này đủ nhỏ thì bảng băm trong bộ nhớ sẽ hoạt động tốt—ngay cả trên máy tính xách tay. Mặt khác, nếu tập làm việc của công việc lớn hơn bộ nhớ khả dụng thì phương pháp sắp xếp có ưu điểm là nó có thể sử dụng đĩa hiệu quả.  Đó là

**Batch Processing with Unix Tools** **|** **393** nguyên tắc tương tự như chúng ta đã thảo luận trong “SSTables và LSM-Trees” ở trang 76: các khối dữ liệu có thể được sắp xếp trong bộ nhớ và ghi ra đĩa dưới dạng tệp phân đoạn, sau đó nhiều phân đoạn được sắp xếp có thể được hợp nhất thành một tệp được sắp xếp lớn hơn. Mergesort có các mẫu truy cập tuần tự hoạt động tốt trên đĩa. (Hãy nhớ rằng việc tối ưu hóa cho I/O tuần tự là chủ đề được lặp đi lặp lại trong Chương 3. Mẫu tương tự lại xuất hiện ở đây.) Tiện ích `sort` trong GNU Coreutils (Linux) tự động xử lý các tập dữ liệu lớn hơn bộ nhớ bằng cách tràn vào đĩa và tự động sắp xếp song song trên nhiều lõi CPU \[9\]. Điều này có nghĩa là chuỗi lệnh Unix đơn giản mà chúng ta đã thấy trước đó dễ dàng mở rộng quy mô thành các tập dữ liệu lớn mà không bị hết bộ nhớ. Nút cổ chai có thể là tốc độ đọc tệp đầu vào từ đĩa.

## Triết lý Unix

Không phải ngẫu nhiên mà chúng ta có thể phân tích một tệp nhật ký khá dễ dàng, bằng cách sử dụng một chuỗi lệnh như trong ví dụ trước: trên thực tế, đây là một trong những ý tưởng thiết kế chính của Unix và nó vẫn còn phù hợp một cách đáng kinh ngạc cho đến ngày nay. Hãy xem xét nó sâu hơn để có thể mượn một số ý tưởng từ Unix \[10\]. Doug McIlroy, nhà phát minh ra các ống Unix, lần đầu tiên mô tả chúng như thế này vào năm 1964 \[11\]: "Chúng ta nên có một số cách kết nối các chương trình như \[a\] vòi tưới vườn—vặn vào một phân khúc khác khi cần thiết phải xoa bóp dữ liệu theo cách khác. Đây cũng là cách của I/O."  Sự tương tự về hệ thống ống nước bị mắc kẹt, và ý tưởng kết nối các chương trình với các đường ống đã trở thành một phần của cái mà ngày nay được gọi là *triết lý Unix*—một bộ nguyên tắc thiết kế đã trở nên phổ biến trong giới phát triển và người dùng Unix. Triết lý được mô tả vào năm 1978 như sau \[12, 13\]:

1. Làm cho mỗi chương trình làm tốt một việc. Để thực hiện một công việc mới, hãy xây dựng lại thay vì làm phức tạp các chương trình cũ bằng cách thêm các “tính năng” mới.
2. Mong đợi đầu ra của mỗi chương trình sẽ trở thành đầu vào của một chương trình khác, chưa được biết đến.  Đừng làm đầu ra lộn xộn với những thông tin không liên quan.  Tránh các định dạng đầu vào cột hoặc nhị phân nghiêm ngặt. Đừng nhấn mạnh vào đầu vào tương tác.
3. Thiết kế và xây dựng phần mềm, thậm chí cả hệ điều hành, để dùng thử sớm, lý tưởng nhất là trong vòng vài tuần. Đừng ngần ngại vứt bỏ những phần vụng về và xây dựng lại chúng.
4. Ưu tiên sử dụng các công cụ hơn là sự trợ giúp không có kỹ năng để làm nhẹ nhiệm vụ lập trình, ngay cả khi bạn phải đi vòng để xây dựng các công cụ và dự kiến sẽ vứt bỏ một số công cụ sau khi sử dụng xong.

Cách tiếp cận này—tự động hóa, tạo mẫu nhanh, lặp lại tăng dần, thân thiện với thử nghiệm và chia nhỏ các dự án lớn thành các phần có thể quản lý được—nghe có vẻ rất giống các phong trào Agile và DevOps ngày nay. Đáng ngạc nhiên là có rất ít thay đổi trong bốn thập kỷ qua.

Công cụ `sort` là một ví dụ tuyệt vời về một chương trình thực hiện tốt một việc. Có thể nói đây là cách triển khai sắp xếp tốt hơn hầu hết các ngôn ngữ lập trình có trong thư viện tiêu chuẩn của chúng (không tràn vào đĩa và không sử dụng nhiều luồng, ngay cả khi điều đó có lợi).  Chưa hết, `sort` hầu như không hữu ích khi đứng riêng lẻ. Nó chỉ trở nên mạnh mẽ khi kết hợp với các công cụ Unix khác, chẳng hạn như `uniq`. Một shell Unix như `bash` cho phép chúng ta dễ dàng *kết hợp* các chương trình nhỏ này thành các công việc xử lý dữ liệu mạnh mẽ đến kinh ngạc. Mặc dù nhiều chương trình trong số này được viết bởi nhiều nhóm người khác nhau nhưng chúng có thể được kết hợp với nhau theo những cách linh hoạt.  Unix làm gì để kích hoạt khả năng kết hợp này?

**Giao diện thống nhất** Nếu bạn mong muốn đầu ra của một chương trình trở thành đầu vào của một chương trình khác, điều đó có nghĩa là các chương trình đó phải sử dụng cùng định dạng dữ liệu—nói cách khác, một giao diện tương thích. Nếu bạn muốn có thể kết nối đầu ra của *bất kỳ* chương trình nào với đầu vào của *bất kỳ* chương trình nào, điều đó có nghĩa là *tất cả* chương trình phải sử dụng cùng một giao diện đầu vào/đầu ra. Trong Unix, giao diện đó là một tệp (hay chính xác hơn là bộ mô tả tệp). Một tập tin chỉ là một chuỗi byte được sắp xếp.  Vì đó là một giao diện đơn giản nên nhiều thứ khác nhau có thể được biểu diễn bằng cùng một giao diện: một tệp thực tế trên hệ thống tệp, một kênh liên lạc đến một quy trình khác (ổ cắm Unix, `stdin`, `stdout`), trình điều khiển thiết bị (giả sử `/dev/audio` hoặc `/dev/lp0`), ổ cắm biểu thị kết nối TCP, v.v. Thật dễ dàng để coi điều này là đương nhiên, nhưng thực sự khá đáng chú ý là những thứ rất khác nhau này có thể chia sẻ một giao diện thống nhất nên chúng có thể dễ dàng được kết nối với nhau.ii Theo quy ước, nhiều (nhưng không phải tất cả) chương trình Unix coi chuỗi byte này là văn bản ASCII. Ví dụ phân tích nhật ký của chúng tôi đã sử dụng thực tế này: `awk`, `sort`, `uniq` và `head` đều xử lý tệp đầu vào của chúng dưới dạng danh sách các bản ghi được phân tách bằng ký tự `\n` (dòng mới, ASCII `0x0A`). Việc lựa chọn `\n` là tùy ý—có thể cho rằng, bộ tách bản ghi ASCII `0x1E` sẽ là lựa chọn tốt hơn vì nó được dùng cho mục đích này \[14\]—nhưng trong mọi trường hợp, thực tế là tất cả các chương trình này đã được tiêu chuẩn hóa về việc sử dụng cùng một bộ tách bản ghi cho phép chúng tương tác với nhau.

ii. Another example of a uniform interface is URLs and HTTP, the foundations of the web. A URL identifies a particular thing (resource) on a website, and you can link to any URL from any other website. A user with a web browser can thus seamlessly jump between websites by following links, even though the servers may be operated by entirely unrelated organizations. This principle seems obvious today, but it was a key insight in making the web the success that it is today. Prior systems were not so uniform: for example, in the era of bulletin board systems (BBSs), each system had its own phone number and baud rate configuration. A refer‐ ence from one BBS to another would have to be in the form of a phone number and modem settings; the user would have to hang up, dial the other BBS, and then manually find the information they were looking for. It wasn’t possible to link directly to some piece of content inside another BBS.

**Batch Processing with Unix Tools** **|** **395**

Việc phân tích từng bản ghi (tức là một dòng đầu vào) mơ hồ hơn. Các công cụ Unix thường chia một dòng thành các trường bằng khoảng trắng hoặc ký tự tab, nhưng CSV (được phân tách bằng dấu phẩy), được phân tách bằng dấu gạch ngang và các mã hóa khác cũng được sử dụng.  Ngay cả một công cụ khá đơn giản như `xargs` cũng có nửa tá tùy chọn dòng lệnh để chỉ định cách phân tích cú pháp dữ liệu đầu vào của nó. Giao diện thống nhất của văn bản ASCII hầu hết đều hoạt động nhưng không đẹp lắm: ví dụ phân tích nhật ký của chúng tôi đã sử dụng `{print $7}` để trích xuất URL, URL này không dễ đọc lắm. Trong một thế giới lý tưởng, điều này có lẽ có thể là `{print $request_url}` hoặc thứ gì đó tương tự. Chúng ta sẽ quay lại ý tưởng này sau. Dù không hoàn hảo nhưng thậm chí hàng chục năm sau, giao diện thống nhất của Unix vẫn là một điều đáng chú ý.  Không có nhiều phần mềm tương tác và soạn thảo tốt như các công cụ Unix: bạn không thể dễ dàng chuyển nội dung tài khoản email và lịch sử mua sắm trực tuyến của mình thông qua công cụ phân tích tùy chỉnh vào bảng tính và đăng kết quả lên mạng xã hội hoặc wiki. Ngày nay, việc các chương trình hoạt động cùng nhau trơn tru như các công cụ Unix là một ngoại lệ, không phải là chuẩn mực. Ngay cả những cơ sở dữ liệu có *cùng một mô hình dữ liệu* cũng thường không giúp việc lấy dữ liệu từ cơ sở dữ liệu này sang cơ sở dữ liệu khác trở nên dễ dàng. Sự thiếu tích hợp này dẫn đến việc Balkan hóa dữ liệu.

### Tách logic và nối dây

Một tính năng đặc trưng khác của các công cụ Unix là việc sử dụng đầu vào tiêu chuẩn (`stdin`) và đầu ra tiêu chuẩn (`stdout`).  Nếu bạn chạy một chương trình và không chỉ định bất cứ điều gì khác, `stdin` sẽ xuất hiện từ bàn phím và `stdout` sẽ xuất hiện trên màn hình.  Tuy nhiên, bạn cũng có thể lấy đầu vào từ một tệp và/hoặc chuyển hướng đầu ra sang một tệp.  Ống cho phép bạn đính kèm `stdout` của một quy trình vào `stdin` của quy trình khác (với bộ đệm trong bộ nhớ nhỏ và không ghi toàn bộ luồng dữ liệu trung gian vào đĩa). Một chương trình vẫn có thể đọc và ghi tệp trực tiếp nếu cần, nhưng cách tiếp cận Unix hoạt động tốt nhất nếu chương trình không lo lắng về đường dẫn tệp cụ thể và chỉ cần sử dụng `stdin` và `stdout`. Điều này cho phép người dùng shell kết nối đầu vào và đầu ra theo bất kỳ cách nào họ muốn;  chương trình không biết hoặc không quan tâm đầu vào đến từ đâu và đầu ra sẽ đi đến đâu. (Người ta có thể nói đây là một dạng *khớp nối lỏng*,*liên kết muộn* \[15\] hoặc  *đảo ngược điều khiển* \[16\].) Việc tách hệ thống dây đầu vào/đầu ra khỏi logic chương trình giúp dễ dàng kết hợp các công cụ nhỏ vào các hệ thống lớn hơn. Bạn thậm chí có thể viết chương trình của riêng mình và kết hợp chúng với các công cụ do hệ điều hành cung cấp. Chương trình của bạn chỉ cần đọc đầu vào từ `stdin` và ghi đầu ra vào `stdout` là có thể tham gia vào các quy trình xử lý dữ liệu. Trong ví dụ phân tích nhật ký, bạn có thể viết một công cụ dịch các chuỗi tác nhân người dùng thành các mã nhận dạng trình duyệt hợp lý hơn hoặc một công cụ dịch địa chỉ IP thành mã quốc gia và chỉ cần cắm nó vào quy trình. Chương trình `sort` không quan tâm liệu nó đang giao tiếp với một phần khác của hệ điều hành hay với chương trình do bạn viết.

Tuy nhiên, có những giới hạn đối với những việc bạn có thể làm với `stdin` và `stdout`. Các chương trình cần nhiều đầu vào hoặc đầu ra đều có thể thực hiện được nhưng phức tạp.  Bạn không thể chuyển đầu ra của chương trình thành kết nối mạng \[17, 18\].iii Nếu một chương trình trực tiếp mở tệp để đọc và ghi hoặc khởi động một chương trình khác dưới dạng quy trình con hoặc mở kết nối mạng thì I/O đó sẽ được chính chương trình kết nối.  Nó vẫn có thể được cấu hình (ví dụ: thông qua các tùy chọn dòng lệnh), nhưng tính linh hoạt của việc kết nối đầu vào và đầu ra trong shell bị giảm.

### Tính minh bạch và thử nghiệm

Một phần lý do khiến các công cụ Unix thành công đến vậy là chúng khiến cho việc xem những gì đang diễn ra khá dễ dàng:

- Các tập tin đầu vào cho các lệnh Unix thường được coi là không thể thay đổi. Điều này có nghĩa là bạn có thể chạy lệnh bao nhiêu lần tùy thích, thử nhiều tùy chọn dòng lệnh khác nhau mà không làm hỏng tệp đầu vào.
- Bạn có thể kết thúc quy trình tại bất kỳ điểm nào, chuyển đầu ra vào `less` và xem xét liệu nó có dạng như mong đợi hay không. Khả năng kiểm tra này rất tốt cho việc gỡ lỗi.
- Bạn có thể ghi đầu ra của một giai đoạn quy trình vào một tệp và sử dụng tệp đó làm đầu vào cho giai đoạn tiếp theo. Điều này cho phép bạn khởi động lại giai đoạn sau mà không cần chạy lại toàn bộ quy trình.

Do đó, mặc dù các công cụ Unix là những công cụ đơn giản, khá thô sơ so với công cụ tối ưu hóa truy vấn của cơ sở dữ liệu quan hệ, nhưng chúng vẫn cực kỳ hữu ích, đặc biệt là cho thử nghiệm.

Tuy nhiên, hạn chế lớn nhất của các công cụ Unix là chúng chỉ chạy trên một máy duy nhất—và đó là lúc các công cụ như Hadoop xuất hiện.

## MapReduce và Hệ thống tệp phân tán

MapReduce hơi giống các công cụ Unix nhưng được phân phối trên hàng nghìn máy. Giống như các công cụ Unix, nó là một công cụ khá thô bạo, mạnh mẽ nhưng hiệu quả một cách đáng ngạc nhiên. Một công việc MapReduce có thể so sánh với một quy trình Unix: nó cần một hoặc nhiều đầu vào và tạo ra một hoặc nhiều đầu ra.

Giống như hầu hết các công cụ Unix, việc chạy công việc MapReduce thường không sửa đổi đầu vào và không có bất kỳ tác dụng phụ nào ngoài việc tạo ra đầu ra. Đầu ra

iii. Except by using a separate tool, such as `netcat` or `curl`. Unix started out trying to represent everything as files, but the BSD sockets API deviated from that convention \[17\]. The research operating systems *Plan 9* and *Inferno* are more consistent in their use of files: they represent a TCP connection as a file in `/net/tcp` \[18\].

các tệp được ghi một lần, theo kiểu tuần tự (không sửa đổi bất kỳ phần hiện có nào của tệp sau khi nó được ghi).

Trong khi các công cụ Unix sử dụng `stdin` và `stdout` làm đầu vào và đầu ra, thì công việc MapReduce đọc và ghi tệp trên hệ thống tệp phân tán.  Trong quá trình triển khai Map-Reduce của Hadoop, hệ thống tệp đó được gọi là HDFS (Hệ thống tệp phân tán Hadoop), một bản triển khai lại mã nguồn mở của Hệ thống tệp Google (GFS) \[19\].

Ngoài HDFS còn tồn tại nhiều hệ thống tệp phân tán khác, chẳng hạn như GlusterFS và Hệ thống tệp Quantcast (QFS) \[20\]. Các dịch vụ lưu trữ đối tượng như Amazon S3, Azure Blob Storage và OpenStack Swift \[21\] giống nhau về nhiều mặt.iv Trong chương này, chúng ta sẽ chủ yếu sử dụng HDFS làm ví dụ đang chạy, nhưng các nguyên tắc áp dụng cho mọi hệ thống tệp phân phối.

HDFS dựa trên nguyên tắc  *không chia sẻ gì* (xem phần giới thiệu Phần II), trái ngược với cách tiếp cận đĩa chia sẻ của các kiến trúc *Bộ lưu trữ đính kèm mạng* (NAS) và *Mạng khu vực lưu trữ* (SAN). Lưu trữ đĩa chia sẻ được triển khai bởi một thiết bị lưu trữ tập trung, thường sử dụng phần cứng tùy chỉnh và cơ sở hạ tầng mạng đặc biệt như Fibre Channel. Mặt khác, cách tiếp cận không chia sẻ không yêu cầu phần cứng đặc biệt, chỉ các máy tính được kết nối bằng mạng trung tâm dữ liệu thông thường.

HDFS bao gồm một quy trình daemon chạy trên mỗi máy, hiển thị dịch vụ mạng cho phép các nút khác truy cập các tệp được lưu trữ trên máy đó (giả sử rằng mọi máy đa năng trong trung tâm dữ liệu đều có một số đĩa được gắn vào nó). Một máy chủ trung tâm được gọi là *NameNode* theo dõi khối tập tin nào được lưu trữ trên máy nào. Do đó, HDFS về mặt khái niệm tạo ra một hệ thống tệp lớn có thể sử dụng dung lượng trên đĩa của tất cả các máy chạy daemon.

Để khắc phục lỗi máy và đĩa, các khối tệp được sao chép trên nhiều máy. Sao chép có thể chỉ đơn giản là một số bản sao của cùng một dữ liệu trên nhiều máy, như trong Chương 5, hoặc sơ đồ *mã hóa xóa* chẳng hạn như mã Reed–Solomon, cho phép khôi phục dữ liệu bị mất với chi phí lưu trữ thấp hơn so với sao chép toàn bộ \[20, 22\]. Các kỹ thuật này tương tự như RAID, cung cấp khả năng dự phòng trên nhiều đĩa được gắn vào cùng một máy; sự khác biệt là trong hệ thống tệp phân tán, việc truy cập và sao chép tệp được thực hiện qua mạng trung tâm dữ liệu thông thường mà không cần phần cứng đặc biệt.

iv. One difference is that with HDFS, computing tasks can be scheduled to run on the machine that stores a copy of a particular file, whereas object stores usually keep storage and computation separate. Reading from a local disk has a performance advantage if network bandwidth is a bottleneck. Note however that if erasure coding is used, the locality advantage is lost, because the data from several machines must be combined in order to reconstitute the original file \[20\].

HDFS đã mở rộng quy mô tốt: tại thời điểm viết bài, các triển khai HDFS lớn nhất chạy trên hàng chục nghìn máy, với dung lượng lưu trữ kết hợp hàng trăm petabyte \[23\].  Quy mô lớn như vậy đã trở nên khả thi vì chi phí lưu trữ và truy cập dữ liệu trên HDFS, sử dụng phần cứng thông thường và phần mềm nguồn mở, thấp hơn nhiều so với dung lượng tương đương trên thiết bị lưu trữ chuyên dụng \[24\].

### Thực thi công việc MapReduce

MapReduce là một khung lập trình mà bạn có thể viết mã để xử lý các tập dữ liệu lớn trong hệ thống tệp phân tán như HDFS. Cách dễ hiểu nhất là tham khảo lại ví dụ phân tích nhật ký máy chủ web trong “Phân tích nhật ký đơn giản” trên trang 391. Mẫu xử lý dữ liệu trong MapReduce rất giống với ví dụ này:

1. Đọc một tập hợp các tệp đầu vào và chia nó thành *các bản ghi*. Trong ví dụ về nhật ký máy chủ web, mỗi bản ghi là một dòng trong nhật ký (nghĩa là `\n` là dấu phân tách bản ghi).
2. Gọi hàm ánh xạ để trích xuất khóa và giá trị từ mỗi bản ghi đầu vào. Trong ví dụ trước, hàm ánh xạ là `awk '{print $7}'`: nó trích xuất URL (`$7`) làm khóa và để trống giá trị.
3. Sắp xếp tất cả các cặp khóa-giá trị theo khóa. Trong ví dụ về nhật ký, việc này được thực hiện bằng lệnh `sort` đầu tiên.
4. Gọi hàm rút gọn để lặp lại các cặp khóa-giá trị đã được sắp xếp.  Nếu có nhiều lần xuất hiện của cùng một khóa, việc sắp xếp đã khiến chúng liền kề nhau trong danh sách, do đó dễ dàng kết hợp các giá trị đó mà không cần phải lưu nhiều trạng thái trong bộ nhớ. Trong ví dụ trước, bộ giảm tốc được triển khai bằng lệnh `uniq -c`, đếm số lượng bản ghi liền kề có cùng khóa.

Bốn bước đó có thể được thực hiện bằng một công việc MapReduce.  Bước 2 (bản đồ) và 4 (thu nhỏ) là nơi bạn viết mã xử lý dữ liệu tùy chỉnh của mình. Bước 1 (chia tệp thành bản ghi) được xử lý bởi trình phân tích cú pháp định dạng đầu vào. Bước 3, bước `sort`, được ẩn trong MapReduce—bạn không cần phải viết nó vì đầu ra từ trình ánh xạ luôn được sắp xếp trước khi nó được đưa vào bộ giảm tốc.

Để tạo một công việc MapReduce, bạn cần triển khai hai hàm gọi lại, trình ánh xạ và trình rút gọn, hoạt động như sau (xem thêm “Truy vấn MapReduce” trên trang 46):

*Mapper* Trình ánh xạ được gọi một lần cho mỗi bản ghi đầu vào và công việc của nó là trích xuất khóa và giá trị từ bản ghi đầu vào. Đối với mỗi đầu vào, nó có thể tạo ra bất kỳ số lượng cặp khóa-giá trị nào (bao gồm cả không có).  Nó không giữ bất kỳ trạng thái nào từ bản ghi đầu vào này sang bản ghi đầu vào tiếp theo, vì vậy mỗi bản ghi được xử lý độc lập.

*Bộ giảm tốc* Khung MapReduce lấy các cặp khóa-giá trị do người lập bản đồ tạo ra, thu thập tất cả các giá trị thuộc cùng một khóa và gọi bộ giảm tốc bằng một trình vòng lặp trên tập hợp các giá trị đó.  Bộ giảm tốc có thể tạo ra các bản ghi đầu ra (chẳng hạn như số lần xuất hiện của cùng một URL).

Trong ví dụ về nhật ký máy chủ web, chúng tôi có lệnh `sort` thứ hai ở bước 5, lệnh này xếp hạng URL theo số lượng yêu cầu.  Trong MapReduce, nếu bạn cần giai đoạn sắp xếp thứ hai, bạn có thể triển khai nó bằng cách viết công việc MapReduce thứ hai và sử dụng đầu ra của công việc đầu tiên làm đầu vào cho công việc thứ hai. Được xem như thế này, vai trò của trình ánh xạ là chuẩn bị dữ liệu bằng cách đưa nó vào một dạng phù hợp để sắp xếp và vai trò của bộ giảm tốc là xử lý dữ liệu đã được sắp xếp.

### Thực thi MapReduce phân tán

Sự khác biệt chính so với các quy trình của lệnh Unix là MapReduce có thể song song hóa một tính toán trên nhiều máy mà bạn không cần phải viết mã để xử lý song song một cách rõ ràng. Trình ánh xạ và trình giảm tốc chỉ hoạt động trên một bản ghi tại một thời điểm; họ không cần biết đầu vào của họ đến từ đâu hoặc đầu ra của họ sẽ đi đến đâu, vì vậy khung có thể xử lý sự phức tạp của việc di chuyển dữ liệu giữa các máy.

Có thể sử dụng các công cụ Unix tiêu chuẩn làm bộ ánh xạ và bộ rút gọn trong tính toán phân tán \[25\], nhưng thông thường hơn, chúng được triển khai dưới dạng các hàm trong ngôn ngữ lập trình thông thường.  Trong Hadoop MapReduce, trình ánh xạ và trình rút gọn đều là một lớp Java triển khai một giao diện cụ thể.  Trong MongoDB và CouchDB, trình ánh xạ và trình rút gọn là các hàm JavaScript (xem “Truy vấn MapReduce” trên trang 46).

Hình 10-1 hiển thị luồng dữ liệu trong công việc MapReduce của Hadoop.  Sự song song hóa của nó dựa trên việc phân vùng (xem Chương 6): đầu vào của một công việc thường là một thư mục trong HDFS và mỗi tệp hoặc khối tệp trong thư mục đầu vào được coi là một phân vùng riêng biệt có thể được xử lý bởi một tác vụ bản đồ riêng biệt (được đánh dấu bằng *m 1*, *m 2* và *m 3* trong Hình 10-1).

Mỗi tệp đầu vào thường có kích thước hàng trăm megabyte. Bộ lập lịch MapReduce (không hiển thị trong sơ đồ) cố gắng chạy từng trình ánh xạ trên một trong các máy lưu trữ bản sao của tệp đầu vào, miễn là máy đó có đủ RAM và tài nguyên CPU dự phòng để chạy tác vụ bản đồ \[26\]. Nguyên tắc này được gọi là *đặt phép tính gần dữ* *liệu* \[27\]: nó tiết kiệm việc sao chép tệp đầu vào qua mạng, giảm tải mạng và tăng tính cục bộ.

![Hình](/img/p423-93.jpg)

*Hình 10-1. Một công việc MapReduce có ba trình ánh xạ và ba trình rút gọn.*

Trong hầu hết các trường hợp, mã ứng dụng sẽ chạy trong tác vụ bản đồ vẫn chưa xuất hiện trên máy được giao nhiệm vụ chạy nó, do đó, khung MapReduce trước tiên sẽ sao chép mã (ví dụ: tệp JAR trong trường hợp chương trình Java) sang các máy thích hợp. Sau đó, nó bắt đầu tác vụ bản đồ và bắt đầu đọc tệp đầu vào, chuyển từng bản ghi một đến lệnh gọi lại của trình ánh xạ.  Đầu ra của trình ánh xạ bao gồm các cặp khóa-giá trị.

Mặt giảm của tính toán cũng được phân vùng.  Trong khi số lượng tác vụ bản đồ được xác định bởi số lượng khối tệp đầu vào, số lượng tác vụ rút gọn được cấu hình bởi tác giả công việc (có thể khác với số lượng tác vụ bản đồ). Để đảm bảo rằng tất cả các cặp khóa-giá trị có cùng khóa đều kết thúc ở cùng một bộ giảm, khung sử dụng hàm băm của khóa để xác định tác vụ rút gọn nào sẽ nhận một cặp khóa-giá trị cụ thể (xem “Phân vùng theo hàm băm của khóa” trên trang 203).

Các cặp khóa-giá trị phải được sắp xếp nhưng tập dữ liệu có thể quá lớn để có thể sắp xếp bằng thuật toán sắp xếp thông thường trên một máy.  Thay vào đó, việc phân loại được thực hiện theo từng giai đoạn. Đầu tiên, mỗi tác vụ bản đồ sẽ phân vùng đầu ra của nó bằng bộ giảm tốc, dựa trên hàm băm của khóa.  Mỗi phân vùng này được ghi vào một tệp đã được sắp xếp trên đĩa cục bộ của trình ánh xạ, sử dụng kỹ thuật tương tự như những gì chúng ta đã thảo luận trong “SSTables và LSM- Trees” ở trang 76.

Bất cứ khi nào trình ánh xạ đọc xong tệp đầu vào và ghi các tệp đầu ra đã được sắp xếp của nó, bộ lập lịch MapReduce sẽ thông báo cho bộ giảm tốc rằng chúng có thể bắt đầu tìm nạp các tệp đầu ra từ trình ánh xạ đó. Bộ giảm tốc kết nối với từng trình ánh xạ và tải xuống các tệp của các cặp khóa-giá trị được sắp xếp cho phân vùng của chúng.  Quá trình phân vùng bằng bộ giảm tốc, sắp xếp và sao chép các phân vùng dữ liệu từ bộ ánh xạ sang bộ giảm tốc được gọi là *trộn bài* \[26\] (một thuật ngữ khó hiểu—không giống như xáo trộn một bộ bài, không có sự ngẫu nhiên trong MapReduce). Tác vụ rút gọn lấy các tệp từ trình ánh xạ và hợp nhất chúng lại với nhau, giữ nguyên thứ tự sắp xếp.  Do đó, nếu những người lập bản đồ khác nhau tạo ra các bản ghi có cùng khóa, chúng sẽ liền kề trong đầu vào bộ giảm tốc được hợp nhất.

Bộ giảm tốc được gọi bằng một khóa và một trình vòng lặp quét dần dần tất cả các bản ghi có cùng một khóa (trong một số trường hợp có thể không vừa với bộ nhớ). Bộ giảm tốc có thể sử dụng logic tùy ý để xử lý các bản ghi này và có thể tạo ra bất kỳ số lượng bản ghi đầu ra nào. Các bản ghi đầu ra này được ghi vào một tệp trên hệ thống tệp phân tán (thông thường, một bản sao trên đĩa cục bộ của máy chạy bộ giảm tốc, với các bản sao trên các máy khác).

### MapReduce workflows

Phạm vi vấn đề bạn có thể giải quyết chỉ bằng một công việc MapReduce bị hạn chế. Quay lại ví dụ phân tích nhật ký, một công việc MapReduce có thể xác định số lượt xem trang trên mỗi URL, nhưng không xác định được các URL phổ biến nhất, vì điều đó yêu cầu vòng sắp xếp thứ hai.

Do đó, việc các công việc MapReduce được xâu chuỗi lại với nhau thành *quy trình công* *việc* là điều rất bình thường, sao cho đầu ra của một công việc trở thành đầu vào cho công việc tiếp theo. Khung công tác Map-Giảm của Hadoop không có bất kỳ hỗ trợ cụ thể nào cho quy trình làm việc, do đó, việc xâu chuỗi này được thực hiện hoàn toàn bằng tên thư mục: công việc đầu tiên phải được định cấu hình để ghi đầu ra của nó vào một thư mục được chỉ định trong HDFS và công việc thứ hai phải được định cấu hình để đọc cùng tên thư mục đó với đầu vào của nó. Theo quan điểm của khung MapReduce, chúng là hai công việc độc lập. Do đó, các công việc MapReduce được xâu chuỗi không giống như các đường dẫn của các lệnh Unix (chuyển trực tiếp đầu ra của một quy trình làm đầu vào cho một quy trình khác, chỉ sử dụng một bộ đệm nhỏ trong bộ nhớ) mà giống một chuỗi lệnh trong đó đầu ra của mỗi lệnh được ghi vào một tệp tạm thời và lệnh tiếp theo sẽ đọc từ tệp tạm thời.  Thiết kế này có những ưu điểm và nhược điểm mà chúng ta sẽ thảo luận trong phần “Vật chất hóa trạng thái trung gian” ở trang 419.

Đầu ra của một công việc hàng loạt chỉ được coi là hợp lệ khi công việc đã hoàn thành thành công (MapReduce loại bỏ một phần đầu ra của một công việc không thành công). Do đó, một công việc trong luồng công việc chỉ có thể bắt đầu khi các công việc trước đó—tức là các công việc tạo ra các thư mục đầu vào của nó—đã hoàn thành thành công.  Để xử lý những phụ thuộc này giữa công việc thực thi, nhiều bộ lập lịch công việc khác nhau cho Hadoop đã được phát triển, bao gồm Oozie, Azkaban, Luigi, Airflow và Pinball \[28\].

Những bộ lập lịch này cũng có các tính năng quản lý hữu ích khi duy trì một bộ sưu tập lớn các công việc hàng loạt. Quy trình làm việc bao gồm 50 đến 100 công việc MapReduce là phổ biến khi xây dựng hệ thống đề xuất \[29\] và trong một tổ chức lớn, nhiều nhóm khác nhau có thể đang thực hiện các công việc khác nhau để đọc kết quả đầu ra của nhau. Hỗ trợ công cụ rất quan trọng để quản lý các luồng dữ liệu phức tạp như vậy. Nhiều công cụ cấp cao hơn khác nhau dành cho Hadoop, chẳng hạn như Pig \[30\], Hive \[31\], Cascading \[32\], Crunch \[33\] và FlumeJava \[34\], cũng thiết lập quy trình làm việc của nhiều giai đoạn MapReduce được tự động kết nối với nhau một cách thích hợp.

### Kết nối và phân nhóm theo phía thu gọn

Chúng ta đã thảo luận về các phép nối trong Chương 2 trong bối cảnh các mô hình dữ liệu và ngôn ngữ truy vấn, nhưng chúng ta chưa đi sâu vào cách triển khai các phép nối trên thực tế.  Đã đến lúc chúng ta chọn lại chủ đề đó.

Trong nhiều bộ dữ liệu, thông thường một bản ghi có liên kết với một bản ghi khác: *khóa ngoại* trong mô hình quan hệ,  *tham chiếu tài liệu* trong mô hình tài liệu hoặc *cạnh* trong mô hình đồ thị.  Việc nối là cần thiết bất cứ khi nào bạn có một số mã cần truy cập vào các bản ghi ở cả hai phía của liên kết đó (cả bản ghi chứa tham chiếu và bản ghi được tham chiếu). Như đã thảo luận trong Chương 2, việc không chuẩn hóa có thể làm giảm nhu cầu kết nối nhưng nhìn chung không loại bỏ hoàn toàn.v Trong cơ sở dữ liệu, nếu bạn thực hiện một truy vấn chỉ liên quan đến một số lượng nhỏ bản ghi, cơ sở dữ liệu thường sẽ sử dụng *chỉ mục* để nhanh chóng xác định vị trí các bản ghi quan tâm (xem Chương 3).  Nếu truy vấn liên quan đến các phép nối, nó có thể yêu cầu tra cứu chỉ mục nhiều lần. Tuy nhiên, MapReduce không có khái niệm về chỉ mục—ít nhất là không theo nghĩa thông thường. Khi một công việc MapReduce được cung cấp một tập hợp các tệp làm đầu vào, nó sẽ đọc toàn bộ nội dung của tất cả các tệp đó; cơ sở dữ liệu sẽ gọi thao tác này là *quét* *toàn bộ bảng*. Nếu bạn chỉ muốn đọc một số lượng nhỏ bản ghi, việc quét toàn bộ bảng sẽ cực kỳ tốn kém so với việc tra cứu chỉ mục.  Tuy nhiên, trong các truy vấn phân tích (xem “Xử lý giao dịch hoặc phân tích?” trên trang 90), người ta thường muốn tính toán tổng hợp trên một số lượng lớn bản ghi. Trong trường hợp này, quét toàn bộ đầu vào có thể là một việc khá hợp lý, đặc biệt nếu bạn có thể xử lý song song trên nhiều máy.

v. The joins we talk about in this book are generally *equi-joins*, the most common type of join, in which a record is associated with other records that have *an identical value* in a particular field (such as an ID). Some databases support more general types of joins, for example using a less-than operator instead of an equality operator, but we do not have space to cover them here.

Khi nói về các phép nối trong bối cảnh xử lý hàng loạt, chúng tôi muốn nói đến việc giải quyết tất cả các lần xuất hiện của một số liên kết trong một tập dữ liệu. Ví dụ: chúng tôi giả định rằng một công việc đang xử lý đồng thời dữ liệu cho tất cả người dùng chứ không chỉ tìm kiếm dữ liệu cho một người dùng cụ thể (việc này sẽ được thực hiện hiệu quả hơn nhiều với một chỉ mục).

**Ví dụ: phân tích các sự kiện hoạt động của người dùng** Một ví dụ điển hình về việc tham gia một công việc hàng loạt được minh họa trong Hình 10-2. Bên trái là nhật ký các sự kiện mô tả những việc mà người dùng đã đăng nhập đã thực hiện trên một trang web (được gọi là *sự kiện hoạt động* hoặc *dữ liệu* *dòng nhấp chuột*) và bên phải là cơ sở dữ liệu về người dùng. Bạn có thể coi ví dụ này như một phần của lược đồ hình sao (xem “Sao và Bông tuyết: Lược đồ cho phân tích” trên trang 93): nhật ký sự kiện là bảng dữ kiện và cơ sở dữ liệu người dùng là một trong các thứ nguyên.

![Hình](/img/p426-94.jpg)

*Hình 10-2. Sự kết hợp giữa nhật ký các sự kiện hoạt động của người dùng và cơ sở dữ liệu về hồ sơ người dùng.*

Nhiệm vụ phân tích có thể cần phải liên hệ hoạt động của người dùng với thông tin hồ sơ người dùng: ví dụ: nếu hồ sơ chứa tuổi hoặc ngày sinh của người dùng thì hệ thống có thể xác định trang nào phổ biến nhất với nhóm tuổi nào. Tuy nhiên, các sự kiện hoạt động chỉ chứa ID người dùng chứ không chứa thông tin hồ sơ người dùng đầy đủ. Việc nhúng thông tin hồ sơ đó vào mọi sự kiện hoạt động rất có thể sẽ quá lãng phí. Do đó, các sự kiện hoạt động cần phải được nối với cơ sở dữ liệu hồ sơ người dùng. Cách triển khai đơn giản nhất của phép nối này sẽ xem xét từng sự kiện hoạt động và truy vấn cơ sở dữ liệu người dùng (trên máy chủ từ xa) về mọi ID người dùng mà nó gặp. Điều này là có thể, nhưng rất có thể nó sẽ có hiệu suất rất kém: thông lượng xử lý sẽ bị giới hạn bởi thời gian khứ hồi tới máy chủ cơ sở dữ liệu, hiệu quả của bộ nhớ đệm cục bộ sẽ phụ thuộc rất nhiều vào việc phân phối dữ liệu và việc chạy song song một số lượng lớn truy vấn có thể dễ dàng làm quá tải cơ sở dữ liệu \[35\].

Để đạt được thông lượng tốt trong quy trình xử lý hàng loạt, việc tính toán phải cục bộ (càng nhiều càng tốt) trên một máy.  Việc thực hiện các yêu cầu truy cập ngẫu nhiên qua mạng cho mọi bản ghi bạn muốn xử lý quá chậm.  Hơn nữa, việc truy vấn cơ sở dữ liệu từ xa có nghĩa là tác vụ hàng loạt trở nên không xác định vì dữ liệu trong cơ sở dữ liệu từ xa có thể thay đổi.

Do đó, cách tiếp cận tốt hơn sẽ là lấy một bản sao của cơ sở dữ liệu người dùng (ví dụ: được trích xuất từ bản sao lưu cơ sở dữ liệu bằng quy trình ETL—xem “Kho dữ liệu” trên trang 91) và đặt nó vào cùng hệ thống tệp phân tán như nhật ký các sự kiện hoạt động của người dùng. Sau đó, bạn sẽ có cơ sở dữ liệu người dùng trong một tập hợp tệp trong HDFS và các bản ghi hoạt động của người dùng trong một tập hợp tệp khác, đồng thời có thể sử dụng MapReduce để tập hợp tất cả các bản ghi có liên quan vào cùng một nơi và xử lý chúng một cách hiệu quả.

### Sort-merge joins

Hãy nhớ lại rằng mục đích của trình ánh xạ là trích xuất khóa và giá trị từ mỗi bản ghi đầu vào. Trong trường hợp của Hình 10-2, khóa này sẽ là ID người dùng: một nhóm người ánh xạ sẽ xem xét các sự kiện hoạt động (trích xuất ID người dùng làm khóa và sự kiện hoạt động làm giá trị), trong khi một nhóm người ánh xạ khác sẽ xem xét cơ sở dữ liệu người dùng (trích xuất ID người dùng làm khóa và ngày sinh của người dùng làm giá trị). Quá trình này được minh họa trong Hình 10-3.

![Hình](/img/p427-95.jpg)

*Hình 10-3. Tham gia hợp nhất sắp xếp bên rút gọn trên ID người dùng. Nếu các tập dữ liệu đầu* *vào được phân chia thành nhiều tệp thì mỗi tệp có thể được xử lý song song bằng nhiều trình ánh* *xạ.*

Khi khung MapReduce phân vùng đầu ra của trình ánh xạ theo khóa và sau đó sắp xếp các cặp khóa-giá trị, hiệu quả là tất cả các sự kiện hoạt động và bản ghi người dùng có cùng ID người dùng sẽ trở nên liền kề với nhau trong đầu vào của bộ giảm tốc.  Công việc Map- Giảm thậm chí có thể sắp xếp các bản ghi được sắp xếp sao cho bộ giảm tốc luôn xem bản ghi từ cơ sở dữ liệu người dùng trước, sau đó là các sự kiện hoạt động theo thứ tự dấu thời gian—kỹ thuật này được gọi là *sắp xếp thứ cấp* \[26\].

Sau đó, bộ giảm tốc có thể thực hiện logic nối thực tế một cách dễ dàng: hàm giảm tốc được gọi một lần cho mỗi ID người dùng và nhờ sắp xếp thứ cấp, giá trị đầu tiên được mong đợi là bản ghi ngày sinh từ cơ sở dữ liệu người dùng. Bộ giảm tốc lưu trữ ngày sinh trong một biến cục bộ rồi lặp lại các sự kiện hoạt động có cùng ID người dùng, xuất ra cặp  *url đã xem* và  *độ tuổi của người xem theo năm*.  Sau đó, Bản đồ- Giảm công việc tiếp theo có thể tính toán sự phân bổ độ tuổi của người xem cho từng URL và phân cụm theo nhóm tuổi.

Vì bộ giảm tốc xử lý tất cả các bản ghi cho một ID người dùng cụ thể trong một lần nên nó chỉ cần giữ một bản ghi người dùng trong bộ nhớ bất kỳ lúc nào và không bao giờ cần thực hiện bất kỳ yêu cầu nào qua mạng.  Thuật toán này được gọi là  *phép nối* *hợp nhất sắp xếp*, vì đầu ra của trình ánh xạ được sắp xếp theo khóa và sau đó các bộ rút gọn sẽ hợp nhất các danh sách bản ghi được sắp xếp từ cả hai phía của phép nối với nhau.

### Tập hợp các dữ liệu liên quan vào cùng một nơi

Trong một phép nối hợp nhất sắp xếp, người ánh xạ và quy trình sắp xếp đảm bảo rằng tất cả dữ liệu cần thiết để thực hiện thao tác nối cho một ID người dùng cụ thể được tập hợp ở cùng một nơi: một lệnh gọi đến bộ giảm tốc. Sau khi đã sắp xếp trước tất cả dữ liệu cần thiết, bộ giảm tốc có thể là một đoạn mã đơn luồng, khá đơn giản, có thể lướt qua các bản ghi với thông lượng cao và chi phí bộ nhớ thấp.

Một cách để nhìn vào kiến trúc này là những người lập bản đồ “gửi tin nhắn” tới bộ thu gọn. Khi trình ánh xạ phát ra một cặp khóa-giá trị, khóa đó sẽ đóng vai trò giống như địa chỉ đích mà giá trị sẽ được gửi tới. Mặc dù khóa chỉ là một chuỗi tùy ý (không phải địa chỉ mạng thực tế như địa chỉ IP và số cổng), nhưng nó hoạt động giống như một địa chỉ: tất cả các cặp khóa-giá trị có cùng khóa sẽ được gửi đến cùng một đích (một lệnh gọi tới bộ giảm tốc).

Việc sử dụng mô hình lập trình MapReduce đã tách biệt các khía cạnh giao tiếp mạng vật lý của quá trình tính toán (đưa dữ liệu đến đúng máy) khỏi logic ứng dụng (xử lý dữ liệu khi bạn có). Sự tách biệt này trái ngược với việc sử dụng cơ sở dữ liệu thông thường, trong đó yêu cầu tìm nạp dữ liệu từ cơ sở dữ liệu thường xảy ra ở đâu đó sâu bên trong một đoạn mã ứng dụng \[36\].  Vì MapReduce xử lý tất cả giao tiếp mạng nên nó cũng bảo vệ mã ứng dụng khỏi phải lo lắng về các lỗi cục bộ, chẳng hạn như sự cố của một nút khác: MapReduce thử lại các tác vụ bị lỗi một cách minh bạch mà không ảnh hưởng đến logic ứng dụng.

**NHÓM THEO** Bên cạnh các phép nối, một cách sử dụng phổ biến khác của mẫu “đưa dữ liệu liên quan đến cùng một nơi” là nhóm các bản ghi theo một số khóa (như trong mệnh đề `GROUP BY` trong SQL).  Tất cả các bản ghi có cùng khóa sẽ tạo thành một nhóm và bước tiếp theo thường là thực hiện một số loại tổng hợp trong mỗi nhóm—ví dụ:

- Đếm số lượng bản ghi trong mỗi nhóm (như trong ví dụ của chúng tôi về tính số lượt xem trang mà bạn sẽ biểu thị dưới dạng tập hợp `COUNT(*)` trong SQL)
- Cộng các giá trị trong một trường cụ thể (`SUM(fieldname)`) trong SQL
- Chọn các bản ghi *k* top theo chức năng xếp hạng nào đó

Cách đơn giản nhất để triển khai thao tác nhóm như vậy với MapReduce là thiết lập trình ánh xạ sao cho các cặp khóa-giá trị mà chúng tạo ra sử dụng khóa nhóm mong muốn. Quá trình phân vùng và sắp xếp sau đó tập hợp tất cả các bản ghi có cùng khóa trong cùng một bộ giảm tốc.  Do đó, việc nhóm và nối trông khá giống nhau khi được triển khai trên MapReduce.

Một cách sử dụng phổ biến khác của việc nhóm là đối chiếu tất cả các sự kiện hoạt động cho một phiên người dùng cụ thể để tìm ra chuỗi hành động mà người dùng đã thực hiện—một quá trình được gọi là *phiên phiên* \[37\]. Ví dụ: phân tích như vậy có thể được sử dụng để tìm hiểu xem liệu người dùng được xem phiên bản mới của trang web của bạn có nhiều khả năng mua hàng hơn những người được xem phiên bản cũ (thử nghiệm A/B) hay để tính toán xem một số hoạt động tiếp thị có đáng giá hay không. Nếu bạn có nhiều máy chủ web xử lý yêu cầu của người dùng thì các sự kiện hoạt động của một người dùng cụ thể rất có thể nằm rải rác trên các tệp nhật ký của nhiều máy chủ khác nhau. Bạn có thể triển khai phiên hoạt động bằng cách sử dụng cookie phiên, ID người dùng hoặc mã định danh tương tự làm khóa nhóm và tập hợp tất cả các sự kiện hoạt động của một người dùng cụ thể vào cùng một nơi, đồng thời phân phối các sự kiện của những người dùng khác nhau trên các phân vùng khác nhau.

### Xử lý độ lệch

Mô hình “đưa tất cả các bản ghi có cùng một khóa đến cùng một nơi” sẽ bị phá vỡ nếu có một lượng rất lớn dữ liệu liên quan đến một khóa duy nhất. Ví dụ: trong mạng xã hội, hầu hết người dùng có thể kết nối với vài trăm người, nhưng một số ít người nổi tiếng có thể có hàng triệu người theo dõi. Các bản ghi cơ sở dữ liệu hoạt động không cân xứng như vậy được gọi là *đối tượng linchpin* \[38\] hoặc *phím nóng*.

Việc thu thập tất cả hoạt động liên quan đến người nổi tiếng (ví dụ: câu trả lời cho nội dung họ đã đăng) trong một bộ giảm tốc duy nhất có thể dẫn đến  *sai lệch* đáng kể (còn được gọi là  *điểm* *nóng*)—nghĩa là một bộ giảm tốc phải xử lý nhiều bản ghi hơn đáng kể so với các bộ giảm tốc khác (xem “Khối lượng công việc bị sai lệch và giảm bớt các điểm nóng” trên trang 205).  Vì công việc MapReduce chỉ hoàn thành khi tất cả các trình ánh xạ và trình rút gọn của nó đã hoàn thành nên mọi công việc tiếp theo phải đợi trình giảm tốc chậm nhất hoàn thành trước khi chúng có thể bắt đầu. Nếu đầu vào nối có phím nóng thì bạn có thể sử dụng một số thuật toán để bù lại. Ví dụ: phương thức  *skewed join* trong Pig trước tiên chạy công việc lấy mẫu để xác định phím nào đang nóng \[39\].  Khi thực hiện nối thực tế, người lập bản đồ sẽ gửi bất kỳ các bản ghi liên quan đến một phím nóng cho một trong một số bộ giảm tốc, được chọn ngẫu nhiên (ngược lại với MapReduce thông thường, chọn bộ giảm tốc một cách xác định dựa trên hàm băm của khóa). Đối với đầu vào khác của phép nối, các bản ghi liên quan đến phím nóng cần được sao chép sang *tất cả* bộ rút gọn xử lý khóa đó \[40\]. Kỹ thuật này trải rộng công việc xử lý phím nóng trên một số bộ giảm tốc, cho phép nó được song song tốt hơn, với chi phí phải sao chép đầu vào kết nối khác thành nhiều bộ giảm tốc. Phương thức *sharded join* trong Crunch cũng tương tự, nhưng yêu cầu các phím nóng phải được chỉ định rõ ràng thay vì sử dụng công việc lấy mẫu. Kỹ thuật này cũng rất giống với kỹ thuật mà chúng ta đã thảo luận trong “Khối lượng công việc bị sai lệch và Giảm các điểm nóng” trên trang 205, sử dụng phương pháp ngẫu nhiên để giảm bớt các điểm nóng trong cơ sở dữ liệu được phân vùng.

Việc tối ưu hóa kết nối sai lệch của Hive có một cách tiếp cận khác. Nó yêu cầu các phím nóng phải được chỉ định rõ ràng trong siêu dữ liệu của bảng và lưu trữ các bản ghi liên quan đến các khóa đó trong các tệp riêng biệt với phần còn lại. Khi thực hiện phép nối trên bảng đó, nó sử dụng phép nối phía bản đồ (xem phần tiếp theo) cho các phím nóng. Khi nhóm các bản ghi theo phím nóng và tổng hợp chúng, bạn có thể thực hiện việc nhóm theo hai giai đoạn.  Giai đoạn MapReduce đầu tiên gửi các bản ghi đến một bộ giảm ngẫu nhiên, sao cho mỗi bộ giảm tốc thực hiện việc nhóm trên một tập hợp con các bản ghi cho phím nóng và tạo ra giá trị tổng hợp nhỏ gọn hơn cho mỗi khóa. Công việc Map-Giảm thứ hai sau đó kết hợp các giá trị từ tất cả các bộ giảm tốc giai đoạn đầu thành một giá trị duy nhất cho mỗi khóa.

**Tham gia bên bản đồ** Các thuật toán nối được mô tả trong phần trước thực hiện logic nối thực tế trong các bộ giảm tốc và do đó được gọi là *các phép nối bên rút gọn*. Người ánh xạ có vai trò chuẩn bị dữ liệu đầu vào: trích xuất khóa và giá trị từ mỗi bản ghi đầu vào, gán các cặp khóa-giá trị cho một phân vùng bộ giảm tốc và sắp xếp theo khóa.

Cách tiếp cận rút gọn có ưu điểm là bạn không cần đưa ra bất kỳ giả định nào về dữ liệu đầu vào: bất kể thuộc tính và cấu trúc của nó, người lập bản đồ có thể chuẩn bị dữ liệu để sẵn sàng tham gia.  Tuy nhiên, nhược điểm là tất cả việc sắp xếp, sao chép vào bộ giảm tốc và hợp nhất các đầu vào của bộ giảm tốc có thể khá tốn kém. Tùy thuộc vào bộ nhớ đệm có sẵn, dữ liệu có thể được ghi vào đĩa nhiều lần khi nó đi qua các giai đoạn của MapReduce \[37\].

Mặt khác, nếu bạn *có thể* đưa ra một số giả định nhất định về dữ liệu đầu vào của mình thì bạn có thể thực hiện các phép nối nhanh hơn bằng cách sử dụng cái gọi là *nối bên bản đồ*. Cách tiếp cận này sử dụng công việc MapReduce rút gọn trong đó không có bộ giảm tốc và không có sự phân loại.  Thay vào đó, mỗi trình ánh xạ chỉ cần đọc một khối tệp đầu vào từ hệ thống tệp phân tán và ghi một tệp đầu ra vào hệ thống tệp—chỉ vậy thôi.

**Tham gia băm phát sóng** Cách đơn giản nhất để thực hiện phép nối phía bản đồ được áp dụng trong trường hợp một tập dữ liệu lớn được nối với một tập dữ liệu nhỏ. Đặc biệt, tập dữ liệu nhỏ cần phải đủ nhỏ để có thể tải hoàn toàn vào bộ nhớ trong mỗi trình ánh xạ.

Ví dụ, hãy tưởng tượng trong trường hợp Hình 10-2 rằng cơ sở dữ liệu người dùng đủ nhỏ để chứa vừa trong bộ nhớ. Trong trường hợp này, khi trình ánh xạ khởi động, trước tiên nó có thể đọc cơ sở dữ liệu người dùng từ hệ thống tệp phân tán vào bảng băm trong bộ nhớ.  Sau khi hoàn tất việc này, trình ánh xạ có thể quét qua các sự kiện hoạt động của người dùng và chỉ cần tra cứu ID người dùng cho từng sự kiện trong bảng băm.vi Vẫn có thể có một số tác vụ bản đồ: một tác vụ cho mỗi khối tệp của đầu vào lớn cho phép nối (trong ví dụ của Hình 10-2, các sự kiện hoạt động là đầu vào lớn). Mỗi trình ánh xạ này sẽ tải toàn bộ dữ liệu đầu vào nhỏ vào bộ nhớ.

Thuật toán đơn giản nhưng hiệu quả này được gọi là *nối băm quảng bá*: từ *broadcast* phản ánh thực tế là mỗi trình ánh xạ cho một phân vùng của đầu vào lớn sẽ đọc toàn bộ đầu vào nhỏ (vì vậy đầu vào nhỏ được "phát" tới tất cả các phân vùng của đầu vào lớn một cách hiệu quả) và từ  *hàm băm* phản ánh việc sử dụng bảng băm.  Phương thức tham gia này được hỗ trợ bởi Pig (dưới tên “tham gia được sao chép”), Hive (“MapJoin”), Cascading và Crunch. Nó cũng được sử dụng trong các công cụ truy vấn kho dữ liệu như Impala \[41\]. Thay vì tải đầu vào kết nối nhỏ vào bảng băm trong bộ nhớ, một giải pháp thay thế là lưu trữ đầu vào kết nối nhỏ trong chỉ mục chỉ đọc trên đĩa cục bộ \[42\].  Các phần được sử dụng thường xuyên của chỉ mục này sẽ vẫn còn trong bộ đệm trang của hệ điều hành, vì vậy phương pháp này có thể cung cấp khả năng tra cứu truy cập ngẫu nhiên nhanh gần như bảng băm trong bộ nhớ, nhưng thực tế không yêu cầu tập dữ liệu phải vừa với bộ nhớ. **Partitioned hash joins** Nếu các đầu vào của phép nối phía bản đồ được phân vùng theo cùng một cách thì phương pháp nối băm có thể được áp dụng cho từng phân vùng một cách độc lập. Trong trường hợp Hình 10-2, bạn có thể sắp xếp để các sự kiện hoạt động và cơ sở dữ liệu người dùng được phân vùng dựa trên chữ số thập phân cuối cùng của ID người dùng (vì vậy có 10 phân vùng ở mỗi bên). Ví dụ: trình ánh xạ 3 trước tiên tải tất cả người dùng có ID kết thúc bằng 3 vào bảng băm, sau đó quét qua tất cả các sự kiện hoạt động cho từng người dùng có ID kết thúc bằng 3. Nếu việc phân vùng được thực hiện chính xác, bạn có thể chắc chắn rằng tất cả các bản ghi bạn có thể muốn tham gia đều nằm trong cùng một phân vùng được đánh số và do đó, mỗi người lập bản đồ chỉ đọc một phân vùng từ mỗi tập dữ liệu đầu vào là đủ. Điều này có ưu điểm là mỗi người lập bản đồ có thể tải một lượng dữ liệu nhỏ hơn vào bảng băm của nó.

vi. This example assumes that there is exactly one entry for each key in the hash table, which is probably true with a user database (a user ID uniquely identifies a user). In general, the hash table may need to contain several entries with the same key, and the join operator will output all matches for a key.

Cách tiếp cận này chỉ hoạt động nếu cả hai đầu vào của liên kết có cùng số lượng phân vùng, với các bản ghi được gán cho các phân vùng dựa trên cùng một khóa và cùng một hàm băm. Nếu đầu vào được tạo bởi các công việc MapReduce trước đó đã thực hiện việc nhóm này thì đây có thể là một giả định hợp lý để đưa ra.

Các phép nối băm được phân vùng được gọi là *các phép nối bản đồ nhóm* trong Hive \[37\].

### Map-side merge joins

Một biến thể khác của phép nối phía bản đồ được áp dụng nếu các tập dữ liệu đầu vào không chỉ được phân vùng theo cùng một cách mà còn được *sắp xếp* dựa trên cùng một khóa. Trong trường hợp này, việc đầu vào có đủ nhỏ để vừa trong bộ nhớ hay không không quan trọng, bởi vì trình ánh xạ có thể thực hiện cùng một thao tác hợp nhất mà bộ giảm tốc thường thực hiện: đọc cả hai tệp đầu vào tăng dần, theo thứ tự khóa tăng dần và khớp các bản ghi có cùng khóa.

Nếu có thể thực hiện phép nối hợp nhất phía bản đồ, điều đó có thể có nghĩa là các công việc MapReduce trước đó đã đưa các tập dữ liệu đầu vào vào biểu mẫu được phân vùng và sắp xếp này ngay từ đầu. Về nguyên tắc, việc nối này có thể được thực hiện ở giai đoạn rút gọn của công việc trước đó. Tuy nhiên, vẫn có thể thích hợp để thực hiện phép nối hợp nhất trong một công việc chỉ dành cho bản đồ riêng biệt, ví dụ: nếu các tập dữ liệu được phân vùng và sắp xếp cũng cần thiết cho các mục đích khác ngoài phép nối cụ thể này.

**Quy trình làm việc của MapReduce với các phép nối phía bản đồ** Khi đầu ra của phép nối MapReduce được sử dụng bởi các công việc xuôi dòng, việc lựa chọn phép nối phía bản đồ hoặc phía rút gọn sẽ ảnh hưởng đến cấu trúc của đầu ra.  Đầu ra của phép nối phía rút gọn được phân vùng và sắp xếp theo khóa nối, trong khi đầu ra của phép nối phía bản đồ được phân vùng và sắp xếp theo cách tương tự như đầu vào lớn (vì một tác vụ bản đồ được bắt đầu cho mỗi khối tệp của đầu vào lớn của phép nối, bất kể phép nối được phân vùng hay phép nối quảng bá được sử dụng).

Như đã thảo luận, các phép nối phía bản đồ cũng đưa ra nhiều giả định hơn về kích thước, cách sắp xếp và phân vùng của các tập dữ liệu đầu vào của chúng. Biết về bố cục vật lý của các tập dữ liệu trong hệ thống tệp phân tán trở nên quan trọng khi tối ưu hóa các chiến lược nối: chỉ biết định dạng mã hóa và tên của thư mục lưu trữ dữ liệu là chưa đủ; bạn cũng phải biết số lượng phân vùng và khóa dùng để phân vùng và sắp xếp dữ liệu.

Trong hệ sinh thái Hadoop, loại siêu dữ liệu về phân vùng tập dữ liệu này thường được duy trì trong HCatalog và kho lưu trữ Hive \[37\].

### Đầu ra của luồng công việc hàng loạt

Chúng ta đã nói rất nhiều về các thuật toán khác nhau để triển khai quy trình công việc của công việc MapReduce, nhưng chúng ta đã bỏ qua một câu hỏi quan trọng: kết quả của tất cả quá trình xử lý đó sau khi hoàn thành là gì? Tại sao chúng ta lại thực hiện tất cả những công việc này ngay từ đầu? Trong trường hợp truy vấn cơ sở dữ liệu, chúng tôi phân biệt mục đích xử lý giao dịch (OLTP) với mục đích phân tích (xem “Xử lý giao dịch hoặc phân tích?” trên trang 90). Chúng tôi thấy rằng các truy vấn OLTP thường tra cứu một số lượng nhỏ bản ghi theo khóa, sử dụng chỉ mục để hiển thị chúng cho người dùng (ví dụ: trên một trang web). Mặt khác, các truy vấn phân tích thường quét qua một số lượng lớn các bản ghi, thực hiện các nhóm và tổng hợp và đầu ra thường có dạng báo cáo: một biểu đồ hiển thị sự thay đổi của một số liệu theo thời gian hoặc 10 mục hàng đầu theo một số xếp hạng hoặc phân tích một số lượng nào đó thành các danh mục phụ. Người sử dụng báo cáo như vậy thường là nhà phân tích hoặc nhà quản lý cần đưa ra quyết định kinh doanh. Xử lý hàng loạt phù hợp ở đâu? Nó không phải là xử lý giao dịch, cũng không phải là phân tích. Nó gần giống với phân tích hơn, trong đó quy trình hàng loạt thường quét qua các phần lớn của tập dữ liệu đầu vào.  Tuy nhiên, quy trình công việc của MapReduce không giống với truy vấn SQL được sử dụng cho mục đích phân tích (xem “So sánh Hadoop với Cơ sở dữ liệu phân tán” trên trang 414).  Đầu ra của một quy trình hàng loạt thường không phải là một báo cáo mà là một loại cấu trúc khác.

**Xây dựng chỉ mục tìm kiếm** Việc sử dụng MapReduce ban đầu của Google là xây dựng các chỉ mục cho công cụ tìm kiếm của nó, được triển khai dưới dạng quy trình công việc gồm 5 đến 10 công việc MapReduce \[1\].  Mặc dù sau đó Google đã ngừng sử dụng MapReduce cho mục đích này \[43\], nhưng sẽ giúp hiểu MapReduce nếu bạn nhìn nó qua lăng kính xây dựng chỉ mục tìm kiếm. (Ngay cả ngày nay, Hadoop MapReduce vẫn là một cách tốt để xây dựng chỉ mục cho Lucene/Solr \[44\].)

Chúng ta đã thấy ngắn gọn trong “Tìm kiếm toàn văn bản và chỉ mục mờ” ở trang 88 cách chỉ mục tìm kiếm toàn văn bản như Lucene hoạt động: đó là một tệp (từ điển thuật ngữ) trong đó bạn có thể tra cứu một từ khóa cụ thể một cách hiệu quả và tìm danh sách tất cả các ID tài liệu chứa từ khóa đó (danh sách bài đăng).  Đây là một cái nhìn rất đơn giản về chỉ mục tìm kiếm—trong thực tế, nó yêu cầu nhiều dữ liệu bổ sung khác nhau để xếp hạng kết quả tìm kiếm theo mức độ liên quan, sửa lỗi chính tả, giải quyết các từ đồng nghĩa, v.v.—nhưng nguyên tắc vẫn giữ nguyên.

Nếu bạn cần thực hiện tìm kiếm toàn văn bản trên một tập hợp tài liệu cố định thì quy trình hàng loạt là một cách rất hiệu quả để xây dựng chỉ mục: trình ánh xạ phân vùng tập hợp tài liệu nếu cần, mỗi bộ giảm tốc sẽ xây dựng chỉ mục cho phân vùng của nó và các tệp chỉ mục được ghi vào hệ thống tệp phân tán.  Việc xây dựng các chỉ mục được phân vùng tài liệu như vậy (xem “Chỉ mục phân vùng và chỉ mục phụ” trên trang 206) được thực hiện song song rất tốt.

Vì truy vấn chỉ mục tìm kiếm theo từ khóa là thao tác chỉ đọc nên các tệp chỉ mục này không thể thay đổi sau khi chúng được tạo.

Nếu bộ tài liệu được lập chỉ mục thay đổi, một tùy chọn là định kỳ chạy lại toàn bộ quy trình lập chỉ mục cho toàn bộ bộ tài liệu và thay thế toàn bộ các tệp chỉ mục trước đó bằng các tệp chỉ mục mới khi hoàn tất. Cách tiếp cận này có thể tốn kém về mặt tính toán nếu chỉ một số lượng nhỏ tài liệu bị thay đổi, nhưng nó có ưu điểm là quá trình lập chỉ mục rất dễ dàng để suy luận về: tài liệu vào, lập chỉ mục ra.

Ngoài ra, có thể xây dựng các chỉ mục tăng dần. Như đã thảo luận trong Chương 3, nếu bạn muốn thêm, xóa hoặc cập nhật tài liệu trong một chỉ mục, Lucene viết ra các tệp phân đoạn mới và hợp nhất và nén các tệp phân đoạn ở chế độ nền một cách không đồng bộ. Chúng ta sẽ thấy nhiều hơn về quá trình xử lý gia tăng như vậy trong Chương 11.

**Khóa-giá trị lưu trữ dưới dạng đầu ra của quy trình hàng loạt** Chỉ mục tìm kiếm chỉ là một ví dụ về kết quả đầu ra có thể có của quy trình xử lý hàng loạt.  Một cách sử dụng phổ biến khác để xử lý hàng loạt là xây dựng các hệ thống máy học như bộ phân loại (ví dụ: bộ lọc thư rác, phát hiện bất thường, nhận dạng hình ảnh) và hệ thống đề xuất (ví dụ: những người bạn có thể biết, sản phẩm bạn có thể quan tâm hoặc các tìm kiếm có liên quan \[29\]).

Đầu ra của các công việc hàng loạt đó thường là một số loại cơ sở dữ liệu: ví dụ: cơ sở dữ liệu có thể được truy vấn theo ID người dùng để có được những người bạn được đề xuất cho người dùng đó hoặc cơ sở dữ liệu có thể được truy vấn theo ID sản phẩm để có được danh sách các sản phẩm liên quan \[45\]. Các cơ sở dữ liệu này cần được truy vấn từ ứng dụng web xử lý các yêu cầu của người dùng, thường tách biệt với cơ sở hạ tầng Hadoop. Vậy làm cách nào để kết quả đầu ra từ quy trình xử lý hàng loạt được đưa trở lại cơ sở dữ liệu nơi ứng dụng web có thể truy vấn nó?

Lựa chọn rõ ràng nhất có thể là sử dụng thư viện máy khách cho cơ sở dữ liệu yêu thích của bạn trực tiếp trong trình ánh xạ hoặc trình rút gọn và ghi trực tiếp từ công việc hàng loạt đến máy chủ cơ sở dữ liệu, mỗi lần một bản ghi.  Điều này sẽ hiệu quả (giả sử các quy tắc tường lửa của bạn cho phép truy cập trực tiếp từ môi trường Hadoop vào cơ sở dữ liệu sản xuất của bạn), nhưng đó là một ý tưởng tồi vì một số lý do:

- Như đã thảo luận trước đây trong bối cảnh liên kết, việc thực hiện yêu cầu mạng cho mỗi bản ghi đơn lẻ sẽ chậm hơn rất nhiều so với thông lượng thông thường của một tác vụ hàng loạt. Ngay cả khi thư viện máy khách hỗ trợ phân nhóm thì hiệu suất vẫn có thể kém.
- Các công việc MapReduce thường chạy nhiều tác vụ song song. Nếu tất cả các trình ánh xạ hoặc trình rút gọn đồng thời ghi vào cùng một cơ sở dữ liệu đầu ra, với tốc độ dự kiến của một quy trình hàng loạt, thì cơ sở dữ liệu đó có thể dễ dàng bị quá tải và hiệu suất của nó đối với truy vấn ies có khả năng bị ảnh hưởng. Điều này có thể gây ra sự cố vận hành ở các phần khác của hệ thống \[35\].
- Thông thường, MapReduce cung cấp sự đảm bảo hoàn toàn hoặc không có gì cho đầu ra công việc: nếu một công việc thành công, kết quả là đầu ra của việc chạy mọi tác vụ chính xác một lần, ngay cả khi một số tác vụ không thành công và phải được thử lại trong quá trình thực hiện; nếu toàn bộ công việc thất bại, không có đầu ra nào được tạo ra.  Tuy nhiên, việc ghi vào hệ thống bên ngoài từ bên trong công việc sẽ tạo ra những tác dụng phụ có thể nhìn thấy bên ngoài mà không thể che giấu theo cách này. Do đó, bạn phải lo lắng về kết quả của các công việc đã hoàn thành một phần sẽ hiển thị với các hệ thống khác và sự phức tạp của các nỗ lực thực hiện nhiệm vụ và thực thi suy đoán của Hadoop.

Một giải pháp tốt hơn nhiều là xây dựng một cơ sở dữ liệu hoàn toàn mới  *bên trong* công việc hàng loạt và ghi nó dưới dạng tệp vào thư mục đầu ra của công việc trong hệ thống tệp phân tán, giống như các chỉ mục tìm kiếm trong phần trước. Sau đó, các tệp dữ liệu đó không thể thay đổi sau khi được ghi và có thể được tải hàng loạt vào các máy chủ xử lý các truy vấn chỉ đọc.  Các kho lưu trữ khóa-giá trị khác nhau hỗ trợ xây dựng các tệp cơ sở dữ liệu trong các công việc MapReduce, bao gồm Voldemort \[46\], Terrapin \[47\], ElephantDB \[48\] và tải hàng loạt HBase \[49\].

Việc xây dựng các tệp cơ sở dữ liệu này là một cách sử dụng tốt của MapReduce: sử dụng trình ánh xạ để trích xuất một khóa và sau đó sắp xếp theo khóa đó đã là một công việc đòi hỏi rất nhiều để xây dựng một chỉ mục. Vì hầu hết các cửa hàng khóa-giá trị này đều ở chế độ chỉ đọc (các tệp chỉ có thể được ghi một lần bởi một tác vụ hàng loạt và sau đó không thể thay đổi), nên cấu trúc dữ liệu khá đơn giản. Ví dụ: chúng không yêu cầu WAL (xem “Làm cho cây B trở nên đáng tin cậy” ở trang 82). Khi tải dữ liệu vào Voldemort, máy chủ tiếp tục cung cấp các yêu cầu đến các tệp dữ liệu cũ trong khi các tệp dữ liệu mới được sao chép từ hệ thống tệp phân tán sang đĩa cục bộ của máy chủ. Sau khi quá trình sao chép hoàn tất, máy chủ sẽ tự động chuyển sang truy vấn các tệp mới. Nếu có vấn đề gì xảy ra trong quá trình này, nó có thể dễ dàng chuyển trở lại các tệp cũ vì chúng vẫn ở đó và không thể thay đổi \[46\].

**Triết lý về kết quả đầu ra của quy trình hàng loạt** Triết lý Unix mà chúng ta đã thảo luận trước đó trong chương này (“Triết lý Unix” trên trang 394) khuyến khích thử nghiệm bằng cách trình bày rất rõ ràng về luồng dữ liệu: một chương trình đọc đầu vào và ghi đầu ra của nó.  Trong quá trình này, đầu vào không thay đổi, mọi đầu ra trước đó đều được thay thế hoàn toàn bằng đầu ra mới và không có tác dụng phụ nào khác. Điều này có nghĩa là bạn có thể chạy lại lệnh bao nhiêu lần tùy thích, điều chỉnh hoặc gỡ lỗi lệnh đó mà không làm xáo trộn trạng thái hệ thống của bạn. Việc xử lý đầu ra từ các công việc MapReduce cũng tuân theo triết lý tương tự. Bằng cách coi đầu vào là bất biến và tránh các tác dụng phụ (chẳng hạn như ghi vào cơ sở dữ liệu bên ngoài), các công việc hàng loạt không chỉ đạt được hiệu suất tốt mà còn trở nên dễ bảo trì hơn nhiều:

- Nếu bạn đưa một lỗi vào mã và đầu ra sai hoặc bị hỏng, bạn chỉ cần quay lại phiên bản mã trước đó và chạy lại công việc, và đầu ra sẽ chính xác trở lại. Hoặc thậm chí đơn giản hơn, bạn có thể giữ kết quả đầu ra cũ trong một thư mục khác và chỉ cần chuyển trở lại thư mục đó. Cơ sở dữ liệu có giao dịch đọc-ghi không có thuộc tính này: nếu bạn triển khai mã lỗi ghi dữ liệu xấu vào cơ sở dữ liệu thì việc khôi phục mã sẽ không có tác dụng gì để sửa dữ liệu trong cơ sở dữ liệu.  (Ý tưởng có thể khôi phục từ mã lỗi được gọi là *khả năng chịu lỗi của con người* \[50\].)
- Do sự dễ dàng quay trở lại này, việc phát triển tính năng có thể tiến hành nhanh hơn trong môi trường mà sai sót có thể dẫn đến thiệt hại không thể khắc phục được.  Nguyên tắc  *giảm thiểu khả năng không thể đảo ngược* này có lợi cho việc phát triển phần mềm Agile \[51\].
- Nếu tác vụ ánh xạ hoặc rút gọn không thành công, khung MapReduce sẽ tự động lên lịch lại cho tác vụ đó và chạy lại trên cùng một đầu vào. Nếu lỗi là do lỗi trong mã, nó sẽ tiếp tục bị lỗi và cuối cùng khiến công việc thất bại sau một vài lần thử; nhưng nếu lỗi là do sự cố nhất thời thì lỗi đó sẽ được chấp nhận. Việc thử lại tự động này chỉ an toàn vì đầu vào không thể thay đổi và đầu ra từ các tác vụ không thành công sẽ bị khung MapReduce loại bỏ.
- Có thể sử dụng cùng một bộ tệp làm đầu vào cho nhiều công việc khác nhau, bao gồm giám sát các công việc tính toán số liệu và đánh giá xem đầu ra của công việc có các đặc điểm mong đợi hay không (ví dụ: bằng cách so sánh nó với đầu ra từ lần chạy trước và đo lường sự khác biệt).
- Giống như các công cụ Unix, các công việc MapReduce tách biệt logic khỏi hệ thống dây điện (cấu hình các thư mục đầu vào và đầu ra), giúp tách biệt các mối quan tâm và cho phép tái sử dụng mã tiềm năng: một nhóm có thể tập trung vào việc triển khai một công việc thực hiện tốt một việc, trong khi các nhóm khác có thể quyết định vị trí và thời điểm thực hiện công việc đó.

Trong những lĩnh vực này, các nguyên tắc thiết kế hoạt động tốt cho Unix dường như cũng hoạt động tốt cho Hadoop—nhưng Unix và Hadoop cũng khác nhau ở một số điểm. Ví dụ: vì hầu hết các công cụ Unix đều giả định các tệp văn bản chưa được gõ, nên chúng phải thực hiện rất nhiều phân tích cú pháp đầu vào (ví dụ phân tích nhật ký của chúng tôi ở đầu chương đã sử dụng `{print $7}` để trích xuất URL).  Trên Hadoop, một số chuyển đổi cú pháp có giá trị thấp được loại bỏ bằng cách sử dụng các định dạng tệp có cấu trúc hơn: Avro (xem “Avro” trên trang 122) và Parquet (xem “Bộ nhớ định hướng theo cột” trên trang 95) thường được sử dụng vì chúng cung cấp mã hóa dựa trên lược đồ hiệu quả và cho phép phát triển các lược đồ của chúng theo thời gian (xem Chương 4).

### So sánh Hadoop với Cơ sở dữ liệu phân tán

Như chúng ta đã thấy, Hadoop giống như một phiên bản phân tán của Unix, trong đó HDFS là hệ thống tập tin và MapReduce là một triển khai kỳ quặc của một quy trình Unix

(điều này xảy ra luôn chạy tiện ích `sort` giữa giai đoạn ánh xạ và giai đoạn rút gọn). Chúng tôi đã thấy cách bạn có thể triển khai các hoạt động nối và nhóm khác nhau dựa trên các nguyên hàm này.

Khi bài báo MapReduce \[1\] được xuất bản, nó—theo một nghĩa nào đó—không hề mới chút nào.  Tất cả các thuật toán xử lý và nối song song mà chúng ta đã thảo luận trong một số phần trước đã được triển khai trong cái gọi là cơ sở dữ liệu *xử lý song* *song đại chúng* (MPP) hơn một thập kỷ trước \[3, 40\].  Ví dụ, máy cơ sở dữ liệu Gamma, Teradata và Tandem NonStop SQL là những công ty tiên phong trong lĩnh vực này \[52\].

Sự khác biệt lớn nhất là cơ sở dữ liệu MPP tập trung vào việc thực thi song song các truy vấn SQL phân tích trên một cụm máy, trong khi sự kết hợp giữa MapReduce và hệ thống tệp phân tán \[19\] cung cấp thứ giống như một hệ điều hành có mục đích chung có thể chạy các chương trình tùy ý.

### Lưu trữ đa dạng

Cơ sở dữ liệu yêu cầu bạn cấu trúc dữ liệu theo một mô hình cụ thể (ví dụ: quan hệ hoặc tài liệu), trong khi các tệp trong hệ thống tệp phân tán chỉ là các chuỗi byte, có thể được ghi bằng bất kỳ mô hình dữ liệu và mã hóa nào. Chúng có thể là tập hợp các bản ghi cơ sở dữ liệu, nhưng chúng cũng có thể là văn bản, hình ảnh, video, kết quả cảm biến, ma trận thưa thớt, vectơ đặc trưng, trình tự bộ gen hoặc bất kỳ loại dữ liệu nào khác. Nói một cách thẳng thắn, Hadoop đã mở ra khả năng chuyển dữ liệu một cách bừa bãi vào HDFS và chỉ sau đó mới tìm ra cách xử lý dữ liệu đó thêm \[53\].  Ngược lại, cơ sở dữ liệu MPP thường yêu cầu mô hình hóa dữ liệu và các mẫu truy vấn ngay từ đầu một cách cẩn thận trước khi nhập dữ liệu vào định dạng lưu trữ độc quyền của cơ sở dữ liệu. Từ quan điểm của những người theo chủ nghĩa thuần túy, có vẻ như việc lập mô hình và nhập cẩn thận này là điều đáng mong muốn, bởi vì nó có nghĩa là người dùng cơ sở dữ liệu có dữ liệu chất lượng tốt hơn để làm việc.  Tuy nhiên, trên thực tế, có vẻ như việc chỉ cung cấp dữ liệu một cách nhanh chóng—ngay cả khi dữ liệu đó ở định dạng thô, khó sử dụng, khó sử dụng—thường có giá trị hơn việc cố gắng quyết định ngay từ đầu về mô hình dữ liệu lý tưởng \[54\]. Ý tưởng này tương tự như kho dữ liệu (xem “Kho dữ liệu” trên trang 91): chỉ cần đưa dữ liệu từ nhiều bộ phận khác nhau của một tổ chức lớn lại với nhau ở một nơi là có giá trị vì nó cho phép kết hợp giữa các tập dữ liệu trước đây khác nhau.  Việc thiết kế lược đồ cẩn thận mà cơ sở dữ liệu MPP yêu cầu sẽ làm chậm quá trình thu thập dữ liệu tập trung đó;  thu thập dữ liệu ở dạng thô và lo lắng về thiết kế lược đồ sau này, cho phép tăng tốc độ thu thập dữ liệu (một khái niệm đôi khi được gọi là “hồ dữ liệu” hoặc “trung tâm dữ liệu doanh nghiệp” \[55\]).

Việc bán phá giá dữ liệu bừa bãi làm thay đổi gánh nặng của việc diễn giải dữ liệu: thay vì buộc nhà sản xuất tập dữ liệu phải đưa nó sang định dạng chuẩn hóa, việc diễn giải dữ liệu trở thành vấn đề của người tiêu dùng (phương pháp lược đồ khi đọc).

\[56\];  xem “Tính linh hoạt của lược đồ trong mô hình tài liệu” trên trang 39).  Đây có thể là một lợi thế nếu nhà sản xuất và người tiêu dùng là những nhóm khác nhau có những ưu tiên khác nhau. Thậm chí có thể không có một mô hình dữ liệu lý tưởng mà thay vào đó là các góc nhìn khác nhau về dữ liệu phù hợp với các mục đích khác nhau. Chỉ cần kết xuất dữ liệu ở dạng thô sẽ cho phép thực hiện một số chuyển đổi như vậy. Cách tiếp cận này được mệnh danh là *nguyên tắc sushi*: “dữ liệu thô tốt hơn” \[57\]. Do đó, Hadoop thường được sử dụng để triển khai các quy trình ETL (xem “Nhà ở kho dữ liệu” trên trang 91): dữ liệu từ các hệ thống xử lý giao dịch được đưa vào hệ thống tệp phân tán ở dạng thô nào đó, sau đó các công việc MapReduce được viết để dọn sạch dữ liệu đó, chuyển đổi nó thành dạng quan hệ và nhập nó vào kho dữ liệu MPP cho mục đích phân tích. Việc lập mô hình dữ liệu vẫn diễn ra nhưng ở một bước riêng biệt, tách rời khỏi việc thu thập dữ liệu.  Việc tách rời này có thể thực hiện được vì hệ thống tệp phân tán hỗ trợ dữ liệu được mã hóa ở bất kỳ định dạng nào.

### Đa dạng về mô hình xử lý

Cơ sở dữ liệu MPP là các phần mềm nguyên khối, được tích hợp chặt chẽ, đảm nhiệm việc bố trí lưu trữ trên đĩa, lập kế hoạch truy vấn, lập lịch và thực thi. Vì các thành phần này đều có thể được điều chỉnh và tối ưu hóa cho các nhu cầu cụ thể của cơ sở dữ liệu nên toàn bộ hệ thống có thể đạt được hiệu suất rất tốt đối với các loại truy vấn mà nó được thiết kế. Hơn nữa, ngôn ngữ truy vấn SQL cho phép các truy vấn biểu cảm và ngữ nghĩa tinh tế mà không cần viết mã, giúp các công cụ đồ họa được sử dụng bởi các nhà phân tích kinh doanh (chẳng hạn như Tableau) có thể truy cập được. Mặt khác, không phải tất cả các loại xử lý đều có thể được biểu diễn một cách hợp lý dưới dạng truy vấn SQL. Ví dụ: nếu bạn đang xây dựng hệ thống đề xuất và học máy hoặc chỉ mục tìm kiếm toàn văn bản với mô hình xếp hạng mức độ liên quan hoặc thực hiện phân tích hình ảnh, rất có thể bạn cần một mô hình xử lý dữ liệu tổng quát hơn.  Những kiểu xử lý này thường rất cụ thể đối với một ứng dụng cụ thể (ví dụ: kỹ thuật tính năng cho máy học, mô hình ngôn ngữ tự nhiên cho dịch máy, chức năng ước tính rủi ro để dự đoán gian lận), vì vậy chúng chắc chắn yêu cầu viết mã chứ không chỉ truy vấn.

MapReduce mang đến cho các kỹ sư khả năng dễ dàng chạy mã của riêng họ trên các tập dữ liệu lớn. Nếu bạn có HDFS và MapReduce, bạn *có thể* xây dựng một công cụ thực thi truy vấn SQL trên đó và thực sự đây là điều mà dự án Hive đã làm \[31\]. Tuy nhiên, bạn cũng có thể viết nhiều dạng quy trình hàng loạt khác không phù hợp để được thể hiện dưới dạng truy vấn SQL.

Sau đó, mọi người nhận thấy rằng MapReduce quá hạn chế và hoạt động quá tệ đối với một số loại xử lý, do đó, nhiều mô hình xử lý khác đã được phát triển dựa trên Hadoop (chúng ta sẽ thấy một số mô hình trong số đó trong “Beyond MapReduce” trên trang 419).  Có hai mô hình xử lý, SQL và MapReduce, là chưa đủ: thậm chí còn cần nhiều mô hình khác nhau hơn!  Và do tính mở của nền tảng Hadoop hình thức, việc thực hiện toàn bộ các phương pháp tiếp cận là khả thi, điều này sẽ không thể thực hiện được trong giới hạn của cơ sở dữ liệu MPP nguyên khối \[58\].

Điều quan trọng là tất cả các mô hình xử lý khác nhau đó đều có thể được chạy trên một cụm máy sử dụng chung, tất cả đều truy cập vào cùng một tệp trên hệ thống tệp phân tán.  Theo cách tiếp cận của Hadoop, không cần phải nhập dữ liệu vào một số hệ thống chuyên biệt khác nhau cho các loại xử lý khác nhau: hệ thống đủ linh hoạt để hỗ trợ một nhóm khối lượng công việc đa dạng trong cùng một cụm.  Việc không phải di chuyển dữ liệu khiến việc lấy giá trị từ dữ liệu trở nên dễ dàng hơn rất nhiều và việc thử nghiệm các mô hình xử lý mới cũng dễ dàng hơn rất nhiều.

Hệ sinh thái Hadoop bao gồm cả cơ sở dữ liệu OLTP truy cập ngẫu nhiên như HBase (xem “SSTables và LSM-Trees” trên trang 76) và cơ sở dữ liệu phân tích kiểu MPP như Impala \[41\].  Cả HBase và Impala đều không sử dụng MapReduce nhưng cả hai đều sử dụng HDFS để lưu trữ. Chúng là những cách tiếp cận rất khác nhau để truy cập và xử lý dữ liệu, tuy nhiên chúng có thể cùng tồn tại và được tích hợp trong cùng một hệ thống.

**Thiết kế cho các lỗi thường gặp** Khi so sánh cơ sở dữ liệu MapReduce với cơ sở dữ liệu MPP, có hai điểm khác biệt nữa trong phương pháp thiết kế: xử lý lỗi và sử dụng bộ nhớ và đĩa.  Các quy trình hàng loạt ít nhạy cảm hơn với các lỗi so với các hệ thống trực tuyến vì chúng không ảnh hưởng ngay lập tức đến người dùng nếu chúng bị lỗi và chúng luôn có thể được chạy lại. Nếu một nút gặp sự cố trong khi truy vấn đang thực thi, hầu hết cơ sở dữ liệu MPP sẽ hủy bỏ toàn bộ truy vấn và cho phép người dùng gửi lại truy vấn hoặc tự động chạy lại truy vấn đó \[3\]. Vì các truy vấn thường chạy trong vài giây hoặc nhiều nhất là vài phút nên cách xử lý lỗi này có thể chấp nhận được vì chi phí cho việc thử lại không quá lớn.  Cơ sở dữ liệu MPP cũng thích lưu giữ càng nhiều dữ liệu càng tốt trong bộ nhớ (ví dụ: sử dụng các phép nối băm) để tránh chi phí đọc từ đĩa.

Mặt khác, MapReduce có thể chấp nhận sự thất bại của tác vụ bản đồ hoặc giảm thiểu mà không ảnh hưởng đến toàn bộ công việc bằng cách thử lại công việc ở mức độ chi tiết của một tác vụ riêng lẻ.  Nó cũng rất háo hức ghi dữ liệu vào đĩa, một phần vì khả năng chịu lỗi và một phần vì giả định rằng dù sao thì tập dữ liệu sẽ quá lớn để vừa với bộ nhớ. Cách tiếp cận MapReduce phù hợp hơn với các công việc lớn hơn: các công việc xử lý nhiều dữ liệu và chạy trong thời gian dài đến mức chúng có thể gặp phải ít nhất một lỗi trong quá trình thực hiện. Trong trường hợp đó, việc chạy lại toàn bộ công việc do lỗi một tác vụ sẽ rất lãng phí.  Ngay cả khi việc khôi phục ở mức độ chi tiết của một nhiệm vụ riêng lẻ gây ra chi phí chung khiến quá trình xử lý không có lỗi chậm hơn, thì đó vẫn có thể là một sự cân bằng hợp lý nếu tỷ lệ thất bại của nhiệm vụ đủ cao. Nhưng những giả định này thực tế đến mức nào? Ở hầu hết các cụm, lỗi máy có xảy ra nhưng chúng không thường xuyên xảy ra - có lẽ hiếm đến mức hầu hết các công việc sẽ không gặp phải.

do đó máy bị lỗi. Có thực sự đáng để phải chịu chi phí đáng kể vì khả năng chịu lỗi không?

Để hiểu lý do MapReduce sử dụng tiết kiệm bộ nhớ và khôi phục cấp tác vụ, sẽ rất hữu ích khi xem xét môi trường mà MapReduce được thiết kế ban đầu. Google có các trung tâm dữ liệu sử dụng hỗn hợp, trong đó các dịch vụ sản xuất trực tuyến và công việc hàng loạt ngoại tuyến chạy trên cùng một máy.  Mọi tác vụ đều có sự phân bổ tài nguyên (lõi CPU, RAM, dung lượng ổ đĩa, v.v.) được thực thi bằng cách sử dụng các bộ chứa. Mọi tác vụ cũng có mức độ ưu tiên và nếu tác vụ có mức độ ưu tiên cao hơn cần nhiều tài nguyên hơn thì các tác vụ có mức độ ưu tiên thấp hơn trên cùng một máy có thể bị chấm dứt (được ưu tiên trước) để giải phóng tài nguyên. Mức độ ưu tiên cũng xác định giá cả của tài nguyên máy tính: các nhóm phải trả tiền cho tài nguyên họ sử dụng và các quy trình có mức độ ưu tiên cao hơn sẽ có giá cao hơn \[59\].

Kiến trúc này cho phép các tài nguyên điện toán không sản xuất (có mức độ ưu tiên thấp) được cam kết quá mức, bởi vì hệ thống biết rằng nó có thể lấy lại các tài nguyên nếu cần thiết.  Ngược lại, việc sử dụng quá nhiều tài nguyên cho phép sử dụng máy móc tốt hơn và hiệu quả cao hơn so với các hệ thống tách biệt các nhiệm vụ sản xuất và phi sản xuất. Tuy nhiên, vì các công việc MapReduce chạy ở mức độ ưu tiên thấp nên chúng có nguy cơ bị ưu tiên bất cứ lúc nào vì quy trình có mức độ ưu tiên cao hơn yêu cầu tài nguyên của chúng. Các công việc hàng loạt “thu dọn các mảnh vụn dưới bàn” một cách hiệu quả, sử dụng bất kỳ tài nguyên máy tính nào còn lại sau khi các quy trình có mức độ ưu tiên cao đã lấy những gì chúng cần.

Tại Google, một tác vụ MapReduce chạy trong một giờ có khoảng 5% nguy cơ bị chấm dứt để nhường chỗ cho quy trình có mức độ ưu tiên cao hơn. Tỷ lệ này cao hơn nhiều so với tỷ lệ lỗi do sự cố phần cứng, khởi động lại máy hoặc các lý do khác \[59\]. Với tỷ lệ ưu tiên này, nếu một công việc có 100 nhiệm vụ, mỗi nhiệm vụ chạy trong 10 phút thì có nguy cơ lớn hơn 50% rằng ít nhất một nhiệm vụ sẽ bị chấm dứt trước khi nó hoàn thành.

Và đây là lý do tại sao MapReduce được thiết kế để chấp nhận việc chấm dứt tác vụ bất ngờ thường xuyên: không phải vì phần cứng đặc biệt không đáng tin cậy, mà bởi vì quyền tự do chấm dứt các quy trình một cách tùy ý cho phép sử dụng tài nguyên tốt hơn trong cụm máy tính.

Trong số các bộ lập lịch cụm nguồn mở, quyền ưu tiên ít được sử dụng rộng rãi hơn. Bộ lập lịch công suất của YARN hỗ trợ tính năng ưu tiên để cân bằng việc phân bổ tài nguyên của các hàng đợi khác nhau \[58\], nhưng tính năng ưu tiên chung không được hỗ trợ trong YARN, Mesos hoặc Kubernetes tại thời điểm viết bài \[60\]. Trong môi trường mà các nhiệm vụ không thường xuyên bị chấm dứt, các quyết định thiết kế của MapReduce sẽ ít có ý nghĩa hơn. Trong phần tiếp theo, chúng ta sẽ xem xét một số lựa chọn thay thế MapReduce để đưa ra các quyết định thiết kế khác nhau.

### Vượt ra ngoài MapReduce

Mặc dù MapReduce đã trở nên rất phổ biến và nhận được nhiều sự cường điệu vào cuối những năm 2000, nhưng nó chỉ là một trong nhiều mô hình lập trình khả thi cho các hệ thống phân tán. Tùy thuộc vào khối lượng dữ liệu, cấu trúc của dữ liệu và loại xử lý được thực hiện với nó, các công cụ khác có thể phù hợp hơn để biểu diễn tính toán.

Tuy nhiên, chúng tôi đã dành nhiều thời gian trong chương này để thảo luận về MapReduce vì nó là một công cụ học tập hữu ích, vì nó là một sự trừu tượng hóa khá rõ ràng và đơn giản trên hệ thống tệp phân tán. Tức là *đơn giản* theo nghĩa là có thể hiểu được nó đang làm gì chứ không phải theo nghĩa là dễ sử dụng. Hoàn toàn ngược lại: việc triển khai một công việc xử lý phức tạp bằng cách sử dụng các API MapReduce thô thực sự khá khó khăn và tốn nhiều công sức—ví dụ: bạn sẽ cần phải triển khai bất kỳ thuật toán nối nào từ đầu \[37\].

Để giải quyết khó khăn khi sử dụng trực tiếp MapReduce, nhiều mô hình lập trình cấp cao hơn khác nhau (Pig, Hive, Cascading, Crunch) đã được tạo dưới dạng trừu tượng hóa trên MapReduce.  Nếu bạn hiểu cách MapReduce hoạt động thì chúng khá dễ học và các cấu trúc cấp cao hơn của chúng khiến nhiều tác vụ xử lý hàng loạt phổ biến dễ thực hiện hơn đáng kể.

Tuy nhiên, cũng có những vấn đề với chính mô hình thực thi MapReduce, những vấn đề này không được khắc phục bằng cách thêm một mức độ trừu tượng khác và biểu hiện là hiệu suất kém đối với một số loại xử lý.  Một mặt, MapReduce rất mạnh mẽ: bạn có thể sử dụng nó để xử lý số lượng lớn dữ liệu gần như tùy ý trên một hệ thống nhiều bên thuê không đáng tin cậy và thường xuyên bị chấm dứt nhiệm vụ và nó vẫn hoàn thành công việc (mặc dù chậm). Mặt khác, các công cụ khác đôi khi nhanh hơn rất nhiều đối với một số loại xử lý.

Trong phần còn lại của chương này, chúng ta sẽ xem xét một số lựa chọn thay thế cho việc xử lý hàng loạt.  Trong Chương 11 chúng ta sẽ chuyển sang xử lý luồng, đây có thể được coi là một cách khác để tăng tốc xử lý hàng loạt.

### Sự vật chất hóa trạng thái trung gian

Như đã thảo luận trước đây, mọi công việc MapReduce đều độc lập với mọi công việc khác. Điểm liên hệ chính của một công việc với phần còn lại của thế giới là các thư mục đầu vào và đầu ra của nó trên hệ thống tệp phân tán. Nếu muốn đầu ra của một công việc trở thành đầu vào cho công việc thứ hai, bạn cần đặt cấu hình thư mục đầu vào của công việc thứ hai giống với thư mục đầu ra của công việc đầu tiên và bộ lập lịch quy trình công việc bên ngoài chỉ phải bắt đầu công việc thứ hai sau khi công việc đầu tiên đã hoàn thành. Thiết lập này là hợp lý nếu đầu ra từ công việc đầu tiên là tập dữ liệu mà bạn muốn xuất bản rộng rãi trong tổ chức của mình. Trong trường hợp đó, bạn cần có thể tham khảo nó

**Beyond MapReduce** **|** **419** theo tên và sử dụng lại nó làm đầu vào cho một số công việc khác nhau (bao gồm cả các công việc do các nhóm khác phát triển). Việc xuất bản dữ liệu đến một vị trí nổi tiếng trong hệ thống tệp phân tán cho phép ghép nối lỏng lẻo để công việc không cần biết ai đang tạo đầu vào hoặc tiêu thụ đầu ra của họ (xem “Tách logic và nối dây” trên trang 396). Tuy nhiên, trong nhiều trường hợp, bạn biết rằng đầu ra của một công việc chỉ được sử dụng làm đầu vào cho một công việc khác do cùng một nhóm duy trì. Trong trường hợp này, các tệp trên hệ thống tệp phân tán chỉ đơn giản là  *trạng thái trung* *gian*: một phương tiện truyền dữ liệu từ công việc này sang công việc tiếp theo. Trong quy trình công việc phức tạp được sử dụng để xây dựng hệ thống đề xuất bao gồm 50 hoặc 100 công việc MapReduce \[29\], có rất nhiều trạng thái trung gian như vậy. Quá trình ghi trạng thái trung gian này vào các tập tin được gọi là  *hiện thực hóa*. (Trước đây, chúng tôi đã gặp thuật ngữ này trong bối cảnh các chế độ xem cụ thể hóa, trong “Tổng hợp: Khối dữ liệu và Chế độ xem cụ thể hóa” ở trang 101. Nó có nghĩa là háo hức tính toán kết quả của một số thao tác và viết nó ra, thay vì tính toán theo yêu cầu khi được yêu cầu.)

Ngược lại, ví dụ phân tích nhật ký ở đầu chương sử dụng các ống Unix để kết nối đầu ra của một lệnh với đầu vào của lệnh khác. Các đường ống không thực hiện đầy đủ trạng thái trung gian mà thay vào đó  *truyền* đầu ra sang đầu vào tăng dần, chỉ sử dụng một bộ đệm nhỏ trong bộ nhớ.

Cách tiếp cận hiện thực hóa hoàn toàn trạng thái trung gian của MapReduce có những nhược điểm so với các đường dẫn Unix:

- Công việc MapReduce chỉ có thể bắt đầu khi tất cả các tác vụ trong các công việc trước đó (tạo ra đầu vào của nó) đã hoàn thành, trong khi các quy trình được kết nối bằng hệ thống Unix được bắt đầu cùng lúc, với đầu ra được sử dụng ngay khi nó được tạo ra. Tải lệch hoặc thay đổi trên các máy khác nhau có nghĩa là một công việc thường có một vài nhiệm vụ khó khăn và mất nhiều thời gian để hoàn thành hơn những nhiệm vụ khác. Việc phải đợi cho đến khi tất cả nhiệm vụ của công việc trước đó hoàn thành sẽ làm chậm quá trình thực thi toàn bộ quy trình công việc.
- Những người lập bản đồ thường dư thừa: họ chỉ đọc lại cùng một tệp vừa được ghi bởi bộ giảm tốc và chuẩn bị cho giai đoạn phân vùng và sắp xếp tiếp theo. Trong nhiều trường hợp, mã của trình ánh xạ có thể là một phần của bộ giảm tốc trước đó: nếu đầu ra của bộ giảm tốc được phân vùng và sắp xếp theo cách giống như đầu ra của trình ánh xạ, thì các bộ giảm tốc có thể được nối trực tiếp với nhau mà không cần xen kẽ với các giai đoạn của trình ánh xạ.
- Lưu trữ trạng thái trung gian trong hệ thống tệp phân tán có nghĩa là các tệp đó được sao chép qua một số nút, điều này thường là quá mức cần thiết đối với dữ liệu tạm thời như vậy.

**Công cụ luồng dữ liệu** Để khắc phục những sự cố này với MapReduce, một số công cụ thực thi mới cho tính toán hàng loạt phân tán đã được phát triển, trong đó nổi tiếng nhất là Spark \[61, 62\], Tez \[63, 64\] và Flink \[65, 66\]. Có nhiều sự khác biệt trong cách chúng được thiết kế, nhưng chúng có một điểm chung: chúng xử lý toàn bộ quy trình công việc như một công việc, thay vì chia nó thành các công việc con độc lập.

Vì chúng mô hình hóa rõ ràng luồng dữ liệu qua một số giai đoạn xử lý nên các hệ thống này được gọi là  *công cụ luồng dữ liệu*.  Giống như MapReduce, chúng hoạt động bằng cách gọi liên tục một hàm do người dùng xác định để xử lý từng bản ghi một trên một luồng. Chúng song song hóa công việc bằng cách phân vùng đầu vào và sao chép đầu ra của một chức năng qua mạng để trở thành đầu vào cho chức năng khác. Không giống như trong MapReduce, các hàm này không cần phải đảm nhận vai trò chặt chẽ của việc luân phiên ánh xạ và thu nhỏ mà thay vào đó có thể được tập hợp theo những cách linh hoạt hơn.  Chúng tôi gọi các hàm này là  *toán tử* và công cụ luồng dữ liệu cung cấp một số tùy chọn khác nhau để kết nối đầu ra của toán tử này với đầu vào của toán tử khác:

- Một tùy chọn là phân vùng lại và sắp xếp các bản ghi theo khóa, giống như trong giai đoạn xáo trộn của MapReduce (xem “Thực thi phân tán của MapReduce” trên trang 400). Tính năng này cho phép sắp xếp các phép nối và nhóm hợp nhất theo cách tương tự như trong MapReduce.
- Một khả năng khác là lấy một số đầu vào và phân vùng chúng theo cách tương tự nhưng bỏ qua việc sắp xếp. Điều này giúp tiết kiệm công sức khi thực hiện các phép nối băm được phân vùng, trong đó việc phân vùng các bản ghi là quan trọng nhưng thứ tự không liên quan vì dù sao việc xây dựng bảng băm cũng sẽ ngẫu nhiên hóa thứ tự.
- Đối với các phép nối băm quảng bá, cùng một đầu ra từ một toán tử có thể được gửi đến tất cả các phân vùng của toán tử nối.

Kiểu công cụ xử lý này dựa trên các hệ thống nghiên cứu như Dryad \[67\] và Nephele \[68\], và nó cung cấp một số ưu điểm so với mô hình MapReduce:

- Công việc tốn kém như sắp xếp chỉ cần được thực hiện ở những nơi thực sự cần thiết, thay vì luôn diễn ra theo mặc định giữa mọi giai đoạn bản đồ và giai đoạn rút gọn.
- Không có các tác vụ bản đồ không cần thiết, vì công việc được thực hiện bởi người lập bản đồ thường có thể được tích hợp vào toán tử rút gọn trước đó (vì người lập bản đồ không thay đổi phân vùng của tập dữ liệu).
- Bởi vì tất cả các kết nối và phụ thuộc dữ liệu trong quy trình làm việc đều được khai báo rõ ràng nên bộ lập lịch có cái nhìn tổng quan về dữ liệu nào được yêu cầu ở đâu, do đó, nó có thể thực hiện tối ưu hóa cục bộ. Ví dụ: nó có thể cố gắng đặt tác vụ tiêu thụ một số dữ liệu trên cùng một máy với tác vụ tạo ra nó, để dữ liệu có thể được

**Beyond MapReduce** **|** **421** được trao đổi thông qua bộ nhớ đệm dùng chung thay vì phải sao chép nó qua mạng.

- Thông thường, trạng thái trung gian giữa các toán tử được lưu giữ trong bộ nhớ hoặc ghi vào đĩa cục bộ là đủ, yêu cầu ít I/O hơn so với ghi nó vào HDFS (nơi nó phải được sao chép sang một số máy và ghi vào đĩa trên mỗi bản sao). MapReduce đã sử dụng tính năng tối ưu hóa này cho đầu ra của trình ánh xạ, nhưng các công cụ luồng dữ liệu sẽ khái quát hóa ý tưởng này cho tất cả trạng thái trung gian.
- Người vận hành có thể bắt đầu thực thi ngay khi đầu vào của họ sẵn sàng; không cần phải đợi toàn bộ giai đoạn trước kết thúc trước khi giai đoạn tiếp theo bắt đầu.
- Các quy trình Máy ảo Java (JVM) hiện có có thể được sử dụng lại để chạy các toán tử mới, giảm chi phí khởi động so với MapReduce (khởi chạy một JVM mới cho mỗi tác vụ).

Bạn có thể sử dụng các công cụ luồng dữ liệu để triển khai các tính toán tương tự như quy trình công việc MapReduce và chúng thường thực thi nhanh hơn đáng kể nhờ các tối ưu hóa được mô tả ở đây. Vì các toán tử là sự khái quát hóa của bản đồ và rút gọn, nên cùng một mã xử lý có thể chạy trên một trong hai công cụ thực thi: các quy trình công việc được triển khai trong Pig, Hive hoặc Cascading có thể được chuyển từ MapReduce sang Tez hoặc Spark bằng một thay đổi cấu hình đơn giản mà không cần sửa đổi mã \[64\]. Tez là một thư viện khá mỏng dựa trên dịch vụ xáo trộn YARN để sao chép dữ liệu thực tế giữa các nút \[58\], trong khi Spark và Flink là các khung lớn bao gồm lớp giao tiếp mạng, bộ lập lịch và API giao diện người dùng của riêng chúng. Chúng ta sẽ sớm thảo luận về các API cấp cao đó.

**Khả năng chịu lỗi** Ưu điểm của việc cụ thể hóa hoàn toàn trạng thái trung gian thành hệ thống tệp phân tán là nó bền, giúp khả năng chịu lỗi khá dễ dàng trong MapReduce: nếu một tác vụ không thành công, nó có thể được khởi động lại trên một máy khác và đọc lại cùng một đầu vào từ hệ thống tệp.

Spark, Flink và Tez tránh ghi trạng thái trung gian vào HDFS, vì vậy họ thực hiện một cách tiếp cận khác để xử lý lỗi: nếu một máy bị lỗi và trạng thái trung gian trên máy đó bị mất, nó sẽ được tính toán lại từ dữ liệu khác vẫn có sẵn (giai đoạn trung gian trước nếu có thể, hoặc nói cách khác là dữ liệu đầu vào ban đầu, thường có trên HDFS).

Để kích hoạt tính toán lại này, khung phải theo dõi cách tính toán một phần dữ liệu nhất định—phân vùng đầu vào nào được sử dụng và toán tử nào được áp dụng cho dữ liệu đó. Spark sử dụng tính năng trừu tượng hóa dữ liệu phân tán linh hoạt (RDD) để theo dõi nguồn gốc của dữ liệu \[61\], trong khi trạng thái toán tử điểm kiểm tra Flink, cho phép nó tiếp tục chạy toán tử gặp lỗi trong quá trình thực thi \[66\].

Khi tính toán lại dữ liệu, điều quan trọng là phải biết liệu tính toán có *có tính xác* *định* hay không: nghĩa là, với cùng một dữ liệu đầu vào, các toán tử có luôn tạo ra cùng một đầu ra không? Câu hỏi này quan trọng nếu một số dữ liệu bị mất đã được gửi đến các nhà khai thác hạ nguồn. Nếu toán tử được khởi động lại và dữ liệu được tính toán lại không giống với dữ liệu bị mất ban đầu, thì các toán tử ở hạ nguồn sẽ rất khó giải quyết những mâu thuẫn giữa dữ liệu cũ và dữ liệu mới. Giải pháp trong trường hợp các toán tử không xác định thường là loại bỏ các toán tử xuôi dòng và chạy lại chúng trên dữ liệu mới.

Để tránh các lỗi xếp tầng như vậy, tốt hơn là làm cho các toán tử có tính xác định. Tuy nhiên, hãy lưu ý rằng hành vi không xác định rất dễ vô tình xâm nhập: ví dụ: nhiều ngôn ngữ lập trình không đảm bảo bất kỳ thứ tự cụ thể nào khi lặp qua các phần tử của bảng băm, nhiều thuật toán xác suất và thống kê rõ ràng dựa vào việc sử dụng số ngẫu nhiên và bất kỳ việc sử dụng đồng hồ hệ thống hoặc nguồn dữ liệu bên ngoài nào đều không mang tính xác định. Những nguyên nhân gây ra tính không xác định như vậy cần phải được loại bỏ để phục hồi một cách đáng tin cậy sau các lỗi, ví dụ bằng cách tạo ra các số giả ngẫu nhiên bằng cách sử dụng một hạt giống cố định.

Khôi phục sau lỗi bằng cách tính toán lại dữ liệu không phải lúc nào cũng là câu trả lời đúng: nếu dữ liệu trung gian nhỏ hơn nhiều so với dữ liệu nguồn hoặc nếu quá trình tính toán tiêu tốn nhiều CPU, thì việc cụ thể hóa dữ liệu trung gian thành các tệp có thể sẽ rẻ hơn so với việc tính toán lại nó.

### Thảo luận về hiện thực hóa

Quay trở lại với sự tương tự của Unix, chúng ta thấy rằng MapReduce giống như ghi đầu ra của mỗi lệnh vào một tệp tạm thời, trong khi các công cụ luồng dữ liệu trông giống các ống dẫn Unix hơn.  Đặc biệt, Flink được xây dựng dựa trên ý tưởng thực thi theo đường ống: nghĩa là chuyển dần đầu ra của toán tử cho các toán tử khác và không đợi đầu vào hoàn tất trước khi bắt đầu xử lý nó.

Một hoạt động sắp xếp chắc chắn cần phải sử dụng toàn bộ đầu vào trước khi có thể tạo ra bất kỳ đầu ra nào, bởi vì có thể bản ghi đầu vào cuối cùng là bản ghi có khóa thấp nhất và do đó cần phải là bản ghi đầu ra đầu tiên.  Do đó, bất kỳ toán tử nào yêu cầu sắp xếp sẽ cần tích lũy trạng thái, ít nhất là tạm thời.  Tuy nhiên, nhiều phần khác của quy trình làm việc có thể được thực thi theo cách thức quy trình.

Khi công việc hoàn thành, đầu ra của nó cần phải được chuyển đến một nơi nào đó bền vững để người dùng có thể tìm thấy và sử dụng nó—rất có thể, nó sẽ được ghi lại vào hệ thống tệp phân tán. Do đó, khi sử dụng công cụ luồng dữ liệu, các bộ dữ liệu cụ thể hóa trên HDFS thường vẫn là đầu vào và đầu ra cuối cùng của công việc. Giống như MapReduce, đầu vào không thể thay đổi và đầu ra được thay thế hoàn toàn. Cải tiến so với MapReduce là bạn cũng tiết kiệm được việc ghi tất cả trạng thái trung gian vào hệ thống tệp.

**Beyond MapReduce** **|** **423**

## Đồ thị và xử lý lặp

Trong “Mô hình dữ liệu giống như biểu đồ” ở trang 49, chúng ta đã thảo luận về việc sử dụng biểu đồ để lập mô hình dữ liệu và sử dụng ngôn ngữ truy vấn biểu đồ để đi qua các cạnh và đỉnh trong biểu đồ. Cuộc thảo luận trong Chương 2 tập trung vào việc sử dụng kiểu OLTP: thực hiện nhanh các truy vấn để tìm một số lượng nhỏ các đỉnh phù hợp với tiêu chí nhất định. Cũng rất thú vị khi xem biểu đồ trong bối cảnh xử lý hàng loạt, trong đó mục tiêu là thực hiện một số loại xử lý hoặc phân tích ngoại tuyến trên toàn bộ biểu đồ. Nhu cầu này thường nảy sinh trong các ứng dụng học máy như công cụ đề xuất hoặc trong hệ thống xếp hạng. Ví dụ: một trong những thuật toán phân tích biểu đồ nổi tiếng nhất là PageRank \[69\], thuật toán này cố gắng ước tính mức độ phổ biến của một trang web dựa trên những gì các trang web khác liên kết đến nó. Nó được sử dụng như một phần của công thức xác định thứ tự các công cụ tìm kiếm trên web trình bày kết quả của chúng.

Các công cụ luồng dữ liệu như Spark, Flink và Tez (xem “Cụ thể hóa trạng thái trung gian” trên trang 419) thường sắp xếp các toán tử trong một công việc dưới dạng biểu đồ chu kỳ có hướng (DAG). Điều này không giống như xử lý biểu đồ: trong các công cụ luồng dữ liệu,  *luồng dữ liệu từ toán tử này sang toán tử khác* được cấu trúc dưới dạng biểu đồ, trong khi bản thân dữ liệu thường bao gồm các bộ dữ liệu kiểu quan hệ. Trong xử lý đồ thị, *bản thân dữ liệu* có dạng đồ thị.  Một sự nhầm lẫn đặt tên đáng tiếc khác!

Nhiều thuật toán đồ thị được thể hiện bằng cách duyệt từng cạnh một, nối một đỉnh với một đỉnh liền kề để truyền một số thông tin và lặp lại cho đến khi đáp ứng một số điều kiện—ví dụ: cho đến khi không còn cạnh nào theo sau hoặc cho đến khi một số liệu nào đó hội tụ. Chúng ta đã thấy một ví dụ trong Hình 2-6, trong đó tạo một danh sách tất cả các vị trí ở Bắc Mỹ có trong cơ sở dữ liệu bằng cách lặp đi lặp lại các cạnh cho biết vị trí nào nằm trong vị trí nào khác (loại thuật toán này được gọi là *đóng bắc* *cầu*).

Có thể lưu trữ biểu đồ trong một hệ thống tệp phân tán (trong các tệp chứa danh sách các đỉnh và cạnh), nhưng ý tưởng “lặp lại cho đến khi hoàn thành” này không thể được thể hiện bằng MapReduce đơn giản, vì nó chỉ thực hiện một lần truyền dữ liệu. Do đó, loại thuật toán này thường được triển khai theo kiểu *lặp lại*:

1. Bộ lập lịch bên ngoài chạy quy trình hàng loạt để tính toán một bước của thuật toán.
2. Khi quá trình xử lý hàng loạt hoàn tất, bộ lập lịch sẽ kiểm tra xem nó đã kết thúc chưa (dựa trên điều kiện hoàn thành—ví dụ: không còn cạnh nào để theo sau hoặc thay đổi so với lần lặp cuối cùng nằm dưới ngưỡng nào đó).
3. Nếu vẫn chưa hoàn thành, bộ lập lịch sẽ quay lại bước 1 và chạy một vòng khác của quy trình xử lý hàng loạt.

Cách tiếp cận này hiệu quả nhưng việc triển khai nó với MapReduce thường rất kém hiệu quả, vì MapReduce không tính đến tính chất lặp lại của thuật toán: nó sẽ luôn đọc toàn bộ tập dữ liệu đầu vào và tạo ra một tập dữ liệu đầu ra hoàn toàn mới, ngay cả khi chỉ một phần nhỏ của biểu đồ đã thay đổi so với lần lặp trước.

### Mô hình xử lý Pregel

Là một phương pháp tối ưu hóa cho đồ thị xử lý hàng loạt, mô hình tính toán *song* *song đồng bộ số lượng lớn* (BSP) \[70\] đã trở nên phổ biến. Trong số những thứ khác, nó được triển khai bởi Apache Giraph \[37\], API GraphX của Spark và API Gelly của Flink \[71\].  Nó còn được gọi là mô hình  *Pregel*, vì bài báo Pregel của Google đã phổ biến phương pháp này để xử lý đồ thị \[72\].

Hãy nhớ lại rằng trong MapReduce, người lập bản đồ về mặt khái niệm “gửi tin nhắn” đến một lệnh gọi cụ thể của bộ giảm tốc vì khung tập hợp tất cả các đầu ra của trình ánh xạ bằng cùng một khóa.  Một ý tưởng tương tự được đưa ra đằng sau Pregel: một đỉnh có thể “gửi tin nhắn” đến một đỉnh khác và thông thường những tin nhắn đó được gửi dọc theo các cạnh trong biểu đồ. Trong mỗi lần lặp, một hàm được gọi cho mỗi đỉnh, chuyển cho nó tất cả các thông báo đã được gửi đến nó—giống như lệnh gọi tới bộ giảm tốc. Sự khác biệt so với MapReduce là trong mô hình Pregel, một đỉnh ghi nhớ trạng thái của nó trong bộ nhớ từ lần lặp này sang lần lặp tiếp theo, do đó hàm chỉ cần xử lý các tin nhắn mới đến. Nếu không có tin nhắn nào được gửi trong một phần nào đó của biểu đồ thì không cần phải thực hiện công việc nào. Nó hơi giống với mô hình tác nhân (xem “Khung tác nhân phân tán” trên trang 138), nếu bạn coi mỗi đỉnh là một tác nhân, ngoại trừ trạng thái đỉnh và thông báo giữa các đỉnh có khả năng chịu lỗi và bền, đồng thời quá trình giao tiếp diễn ra theo các vòng cố định: ở mỗi lần lặp, khung sẽ gửi tất cả các thông báo được gửi trong lần lặp trước đó. Các diễn viên thường không có sự đảm bảo về thời gian như vậy.

**Khả năng chịu lỗi** Thực tế là các đỉnh chỉ có thể giao tiếp bằng cách truyền tin nhắn (không phải bằng cách truy vấn trực tiếp lẫn nhau) giúp cải thiện hiệu suất của các công việc Pregel, vì các tin nhắn có thể được phân nhóm và ít phải chờ đợi để liên lạc hơn. Việc chờ đợi duy nhất là giữa các lần lặp: vì mô hình Pregel đảm bảo rằng tất cả các tin nhắn được gửi trong một lần lặp sẽ được gửi trong lần lặp tiếp theo, nên lần lặp trước phải kết thúc hoàn toàn và tất cả các tin nhắn của nó phải được sao chép qua mạng trước khi lần lặp tiếp theo có thể bắt đầu. Mặc dù mạng cơ bản có thể loại bỏ, sao chép hoặc tùy ý trì hoãn các tin nhắn (xem “Mạng không đáng tin cậy” trên trang 277), việc triển khai Pregel đảm bảo rằng các tin nhắn được xử lý chính xác một lần tại đỉnh đích của chúng trong lần lặp tiếp theo. Giống như MapReduce, khung này phục hồi một cách minh bạch sau các lỗi nhằm đơn giản hóa mô hình lập trình cho các thuật toán trên Pregel.

**Beyond MapReduce** **|** **425**

Khả năng chịu lỗi này đạt được bằng cách kiểm tra định kỳ trạng thái của tất cả các đỉnh ở cuối vòng lặp—tức là ghi trạng thái đầy đủ của chúng vào bộ lưu trữ lâu dài. Nếu một nút bị lỗi và trạng thái trong bộ nhớ của nó bị mất, giải pháp đơn giản nhất là khôi phục toàn bộ quá trình tính toán biểu đồ về điểm kiểm tra cuối cùng và khởi động lại quá trình tính toán.  Nếu thuật toán mang tính xác định và các thông báo được ghi lại, thì cũng có thể chỉ khôi phục có chọn lọc phân vùng bị mất (như chúng ta đã thảo luận trước đây về công cụ luồng dữ liệu) \[72\].

**Thực thi song song** Một đỉnh không cần biết nó đang thực thi trên máy vật lý nào; khi nó gửi tin nhắn đến các đỉnh khác, nó chỉ cần gửi chúng đến ID đỉnh. Tùy thuộc vào khung để phân vùng biểu đồ — tức là quyết định đỉnh nào chạy trên máy nào và cách định tuyến các tin nhắn qua mạng để chúng đến đúng nơi.

Bởi vì mô hình lập trình chỉ xử lý một đỉnh tại một thời điểm (đôi khi được gọi là “tư duy như một đỉnh”) nên khung có thể phân chia đồ thị theo những cách tùy ý.  Lý tưởng nhất là nó sẽ được phân vùng sao cho các đỉnh được đặt trên cùng một máy nếu chúng cần giao tiếp nhiều. Tuy nhiên, việc tìm kiếm một phân vùng được tối ưu hóa như vậy rất khó—trong thực tế, đồ thị thường được phân chia đơn giản bằng ID đỉnh được gán tùy ý, không cố gắng nhóm các đỉnh liên quan lại với nhau.

Kết quả là, các thuật toán đồ thị thường có nhiều chi phí giao tiếp giữa các máy và trạng thái trung gian (thông báo được gửi giữa các nút) thường lớn hơn biểu đồ ban đầu. Chi phí gửi tin nhắn qua mạng có thể làm chậm đáng kể các thuật toán đồ thị phân tán.

Vì lý do này, nếu biểu đồ của bạn có thể vừa với bộ nhớ trên một máy tính thì rất có thể thuật toán một máy (thậm chí có thể là một luồng) sẽ hoạt động tốt hơn quy trình hàng loạt phân tán \[73, 74\]. Ngay cả khi đồ thị lớn hơn bộ nhớ, nó có thể vừa với các đĩa của một máy tính, việc xử lý một máy bằng cách sử dụng một khung như GraphChi là một lựa chọn khả thi \[75\]. Nếu đồ thị quá lớn để có thể vừa với một máy, thì cách tiếp cận phân tán như Pregel là không thể tránh khỏi;  các thuật toán đồ thị song song hiệu quả là một lĩnh vực đang được nghiên cứu \[76\].

## API và ngôn ngữ cấp cao

Qua nhiều năm kể từ khi MapReduce lần đầu tiên trở nên phổ biến, các công cụ thực thi để xử lý hàng loạt phân tán đã trưởng thành.  Đến nay, cơ sở hạ tầng đã trở nên đủ mạnh để lưu trữ và xử lý nhiều petabyte dữ liệu trên các cụm hơn 10.000 máy.  Vì vấn đề vận hành vật lý các quy trình hàng loạt ở quy mô như vậy ít nhiều được coi là đã được giải quyết nên sự chú ý đã chuyển sang các lĩnh vực khác: cải thiện mô hình lập trình, nâng cao hiệu quả xử lý và mở rộng tập hợp các vấn đề mà các công nghệ này có thể giải quyết.

Như đã thảo luận trước đây, các ngôn ngữ và API cấp cao hơn như Hive, Pig, Cascading và Crunch đã trở nên phổ biến vì việc lập trình các công việc MapReduce bằng tay khá tốn công sức. Khi Tez xuất hiện, những ngôn ngữ cấp cao này còn có thêm lợi ích là có thể chuyển sang công cụ thực thi luồng dữ liệu mới mà không cần phải viết lại mã công việc.  Spark và Flink cũng bao gồm các API luồng dữ liệu cấp cao của riêng họ, thường lấy cảm hứng từ FlumeJava \[34\].

Các API luồng dữ liệu này thường sử dụng các khối xây dựng kiểu quan hệ để thể hiện phép tính: nối các tập dữ liệu theo giá trị của một số trường; nhóm các bộ dữ liệu theo khóa; lọc theo điều kiện nào đó; và tổng hợp các bộ dữ liệu bằng cách đếm, tính tổng hoặc các hàm khác. Trong nội bộ, các hoạt động này được triển khai bằng cách sử dụng các thuật toán nối và nhóm khác nhau mà chúng ta đã thảo luận trước đó trong chương này. Bên cạnh lợi thế rõ ràng là yêu cầu ít mã hơn, các giao diện cấp cao này còn cho phép sử dụng tương tác, trong đó bạn viết mã phân tích tăng dần trong một trình bao và chạy mã đó thường xuyên để quan sát xem nó đang làm gì. Phong cách phát triển này rất hữu ích khi khám phá tập dữ liệu và thử nghiệm các phương pháp tiếp cận để xử lý nó. Nó cũng gợi nhớ đến triết lý Unix mà chúng ta đã thảo luận trong “Triết lý Unix” ở trang 394.

Hơn nữa, các giao diện cấp cao này không chỉ giúp con người sử dụng hệ thống hiệu quả hơn mà còn cải thiện hiệu quả thực hiện công việc ở cấp độ máy.

**Việc chuyển sang các ngôn ngữ truy vấn khai báo** Một lợi thế của việc chỉ định các phép nối là toán tử quan hệ, so với việc đánh vần mã thực hiện phép nối, là khung có thể phân tích các thuộc tính của các đầu vào nối và tự động quyết định thuật toán nối nào đã nói ở trên sẽ phù hợp nhất cho nhiệm vụ hiện tại. Hive, Spark và Flink có các trình tối ưu hóa truy vấn dựa trên chi phí có thể thực hiện việc này và thậm chí thay đổi thứ tự các phép nối để giảm thiểu lượng trạng thái trung gian \[66, 77, 78, 79\].

Việc lựa chọn thuật toán nối có thể tạo ra sự khác biệt lớn đối với hiệu suất của một công việc hàng loạt và thật tuyệt khi không phải hiểu và ghi nhớ tất cả các thuật toán nối khác nhau mà chúng ta đã thảo luận trong chương này. Điều này có thể thực hiện được nếu các phép nối được chỉ định theo cách *khai báo*: ứng dụng chỉ cần nêu rõ các phép nối nào là bắt buộc và trình tối ưu hóa truy vấn sẽ quyết định cách chúng có thể được thực thi tốt nhất. Trước đây chúng tôi đã nghĩ ra ý tưởng này trong “Ngôn ngữ truy vấn cho dữ liệu” ở trang 42. Tuy nhiên, theo những cách khác, MapReduce và các phiên bản kế thừa luồng dữ liệu của nó rất khác với mô hình truy vấn khai báo đầy đủ của SQL. MapReduce được xây dựng dựa trên ý tưởng về các lệnh gọi lại hàm: đối với mỗi bản ghi hoặc nhóm bản ghi, một hàm do người dùng xác định (trình ánh xạ hoặc trình rút gọn) sẽ được gọi và hàm đó có thể gọi mã tùy ý để quyết định đầu ra gì. Cách tiếp cận này có ưu điểm là bạn có thể vẽ

**Beyond MapReduce** **|** **427** dựa trên một hệ sinh thái rộng lớn gồm các thư viện hiện có để thực hiện những việc như phân tích cú pháp, phân tích ngôn ngữ tự nhiên, phân tích hình ảnh và chạy các thuật toán số hoặc thống kê.

Quyền tự do dễ dàng chạy mã tùy ý là điều từ lâu đã giúp phân biệt các hệ thống xử lý hàng loạt của di sản MapReduce với cơ sở dữ liệu MPP (xem “So sánh Hadoop với Cơ sở dữ liệu phân tán” trên trang 414);  mặc dù cơ sở dữ liệu có các phương tiện để viết các hàm do người dùng định nghĩa nhưng chúng thường cồng kềnh khi sử dụng và không được tích hợp tốt với các trình quản lý gói và hệ thống quản lý phụ thuộc được sử dụng rộng rãi trong hầu hết các ngôn ngữ lập trình (chẳng hạn như Maven cho Java, npm cho Java-Script và Rubygems cho Ruby).

Tuy nhiên, các công cụ luồng dữ liệu đã phát hiện ra rằng cũng có những lợi thế khi kết hợp nhiều tính năng khai báo hơn trong các khu vực ngoài các phép nối. Ví dụ: nếu một hàm gọi lại chỉ chứa một điều kiện lọc đơn giản hoặc nó chỉ chọn một số trường từ một bản ghi thì sẽ tốn đáng kể chi phí CPU khi gọi hàm trên mỗi bản ghi. Nếu các hoạt động lọc và ánh xạ đơn giản như vậy được thể hiện theo cách khai báo thì trình tối ưu hóa truy vấn có thể tận dụng bố cục lưu trữ theo hướng cột (xem “Bộ nhớ hướng theo cột” trên trang 95) và chỉ đọc các cột được yêu cầu từ đĩa. Hive, Spark DataFrames và Impala cũng sử dụng cách thực thi theo vectơ (xem “Băng thông bộ nhớ và xử lý theo vectơ” trên trang 99): lặp lại dữ liệu trong một vòng lặp bên trong chặt chẽ, thân thiện với bộ nhớ đệm của CPU và tránh các lệnh gọi hàm. Spark tạo mã byte JVM \[79\] và Impala sử dụng LLVM để tạo mã gốc cho các vòng lặp bên trong này \[41\].

Bằng cách kết hợp các khía cạnh khai báo trong các API cấp cao và có các trình tối ưu hóa truy vấn có thể tận dụng chúng trong quá trình thực thi, các khung xử lý hàng loạt bắt đầu trông giống cơ sở dữ liệu MPP hơn (và có thể đạt được hiệu suất tương đương). Đồng thời, nhờ khả năng mở rộng có thể chạy mã tùy ý và đọc dữ liệu ở các định dạng tùy ý, chúng vẫn giữ được lợi thế về tính linh hoạt của mình.

**Chuyên môn hóa cho các lĩnh vực khác nhau** Mặc dù khả năng mở rộng của việc có thể chạy mã tùy ý là hữu ích, nhưng cũng có nhiều trường hợp phổ biến trong đó các mẫu xử lý tiêu chuẩn tiếp tục tái diễn và do đó cần có các triển khai có thể tái sử dụng của các khối xây dựng chung. Theo truyền thống, cơ sở dữ liệu MPP đã phục vụ nhu cầu của các nhà phân tích kinh doanh thông minh và báo cáo kinh doanh, nhưng đó chỉ là một trong nhiều lĩnh vực sử dụng xử lý hàng loạt.

Một lĩnh vực khác có tầm quan trọng ngày càng tăng là thuật toán thống kê và số, cần thiết cho các ứng dụng học máy như hệ thống phân loại và đề xuất.  Các triển khai có thể tái sử dụng đang xuất hiện: ví dụ: Mahout triển khai các thuật toán khác nhau cho máy học trên MapReduce, Spark và Flink, trong khi MADlib triển khai chức năng tương tự bên trong cơ sở dữ liệu MPP quan hệ (Apache HAWQ) \[54\].

Cũng hữu ích là các thuật toán không gian như *k-láng giềng gần nhất* \[80\], tìm kiếm các mục gần với một mục nhất định trong không gian đa chiều nào đó—một kiểu tìm kiếm tương tự. Tìm kiếm gần đúng cũng rất quan trọng đối với các thuật toán phân tích bộ gen, những thuật toán cần tìm các chuỗi tương tự nhưng không giống nhau \[81\]. Các công cụ xử lý hàng loạt đang được sử dụng để thực hiện phân tán các thuật toán từ nhiều miền ngày càng rộng.  Khi các hệ thống xử lý hàng loạt có được chức năng tích hợp và các toán tử khai báo cấp cao, đồng thời khi cơ sở dữ liệu MPP trở nên có thể lập trình và linh hoạt hơn, cả hai bắt đầu trông giống nhau hơn: cuối cùng, tất cả chúng chỉ là các hệ thống lưu trữ và xử lý dữ liệu.

## Tóm tắt

Trong chương này chúng ta đã khám phá chủ đề xử lý hàng loạt.  Chúng tôi bắt đầu bằng cách xem xét các công cụ Unix như `awk`, `grep` và `sort`, đồng thời chúng tôi thấy triết lý thiết kế của những công cụ đó được áp dụng như thế nào vào MapReduce và các công cụ luồng dữ liệu gần đây hơn. Một số nguyên tắc thiết kế đó là đầu vào là bất biến, đầu ra được dự định trở thành đầu vào cho một chương trình khác (chưa được biết đến) và các vấn đề phức tạp được giải quyết bằng cách tạo ra các công cụ nhỏ “làm tốt một việc”. Trong thế giới Unix, giao diện thống nhất cho phép một chương trình được kết hợp với một chương trình khác là các tệp và đường dẫn; trong MapReduce, giao diện đó là một hệ thống tệp phân tán.  Chúng tôi thấy rằng các công cụ luồng dữ liệu bổ sung các cơ chế truyền dữ liệu giống như đường ống của riêng chúng để tránh hiện thực hóa trạng thái trung gian cho hệ thống tệp phân tán, nhưng đầu vào ban đầu và đầu ra cuối cùng của công việc vẫn thường là HDFS. Hai vấn đề chính mà các khung xử lý hàng loạt phân tán cần giải quyết là:

*Phân vùng* Trong MapReduce, người lập bản đồ được phân vùng theo khối tệp đầu vào. Đầu ra của trình ánh xạ được phân vùng lại, sắp xếp và hợp nhất thành một số phân vùng giảm tốc có thể định cấu hình. Mục đích của quá trình này là tập hợp tất cả dữ liệu liên quan— ví dụ: tất cả các bản ghi có cùng khóa—vào cùng một nơi.

Các công cụ luồng dữ liệu Post-MapReduce cố gắng tránh sắp xếp trừ khi điều đó được yêu cầu, nhưng mặt khác, chúng thực hiện một cách tiếp cận tương tự để phân vùng. *Khả năng chịu lỗi* MapReduce thường xuyên ghi vào đĩa, điều này giúp dễ dàng khôi phục từ một tác vụ bị lỗi riêng lẻ mà không cần khởi động lại toàn bộ công việc nhưng sẽ làm chậm quá trình thực thi trong trường hợp không có lỗi.  Các công cụ luồng dữ liệu thực hiện ít hiện thực hóa trạng thái trung gian hơn và lưu giữ nhiều dữ liệu hơn trong bộ nhớ, điều đó có nghĩa là chúng cần tính toán lại nhiều dữ liệu hơn nếu một nút bị lỗi. Các toán tử xác định làm giảm lượng dữ liệu cần được tính toán lại.

Chúng tôi đã thảo luận về một số thuật toán nối cho MapReduce, hầu hết chúng cũng được sử dụng nội bộ trong cơ sở dữ liệu MPP và công cụ luồng dữ liệu. Chúng cũng cung cấp một minh họa tốt về cách hoạt động của các thuật toán phân vùng:

*Sắp xếp-kết hợp các phép nối* Mỗi đầu vào được nối đều đi qua một trình ánh xạ trích xuất khóa nối. Bằng cách phân vùng, sắp xếp và hợp nhất, tất cả các bản ghi có cùng khóa sẽ thực hiện cùng một lệnh gọi bộ giảm tốc. Chức năng này sau đó có thể xuất ra các bản ghi đã nối.

*Tham gia băm phát sóng* Một trong hai đầu vào nối có kích thước nhỏ nên nó không được phân vùng và có thể được tải hoàn toàn vào bảng băm. Do đó, bạn có thể khởi động trình ánh xạ cho từng phân vùng của đầu vào nối lớn, tải bảng băm cho đầu vào nhỏ vào mỗi trình ánh xạ, sau đó quét qua từng bản ghi đầu vào lớn, truy vấn bảng băm cho mỗi bản ghi.

*Các phép nối băm được phân vùng* Nếu hai đầu vào nối được phân vùng theo cùng một cách (sử dụng cùng khóa, cùng hàm băm và cùng số lượng phân vùng), thì phương pháp bảng băm có thể được sử dụng độc lập cho từng phân vùng.

Các công cụ xử lý hàng loạt phân tán có mô hình lập trình bị hạn chế có chủ ý: các chức năng gọi lại (như trình ánh xạ và bộ giảm tốc) được coi là không trạng thái và không có tác dụng phụ có thể nhìn thấy bên ngoài ngoài đầu ra được chỉ định của chúng.  Hạn chế này cho phép khung che giấu một số vấn đề về hệ thống phân tán cứng đằng sau sự trừu tượng của nó: khi gặp sự cố và sự cố mạng, các tác vụ có thể được thử lại một cách an toàn và đầu ra từ mọi tác vụ thất bại sẽ bị loại bỏ. Nếu một số tác vụ cho một phân vùng thành công thì chỉ một trong số chúng thực sự hiển thị đầu ra của nó. Nhờ có khung, mã của bạn trong công việc xử lý hàng loạt không cần phải lo lắng về việc triển khai các cơ chế chịu lỗi: khung có thể đảm bảo rằng đầu ra cuối cùng của công việc giống như khi không có lỗi nào xảy ra, mặc dù trên thực tế, nhiều nhiệm vụ khác nhau có thể phải được thử lại. Những ngữ nghĩa đáng tin cậy này mạnh hơn nhiều so với những gì bạn thường có trong các dịch vụ trực tuyến xử lý yêu cầu của người dùng và ghi vào cơ sở dữ liệu như một tác dụng phụ của việc xử lý yêu cầu.

Đặc điểm nổi bật của công việc xử lý hàng loạt là nó đọc một số dữ liệu đầu vào và tạo ra một số dữ liệu đầu ra mà không sửa đổi đầu vào - nói cách khác, đầu ra được lấy từ đầu vào. Điều quan trọng là dữ liệu đầu vào *có giới hạn*: nó có kích thước cố định, đã biết (ví dụ: nó bao gồm một tập hợp các tệp nhật ký tại một thời điểm nào đó hoặc ảnh chụp nhanh nội dung của cơ sở dữ liệu). Bởi vì nó bị giới hạn nên công việc sẽ biết khi nào nó đọc xong toàn bộ dữ liệu đầu vào và do đó công việc cuối cùng sẽ hoàn thành khi nó được hoàn thành.

Trong chương tiếp theo, chúng ta sẽ chuyển sang xử lý luồng, trong đó đầu vào *không bị ràng buộc*—nghĩa là bạn vẫn có một công việc, nhưng đầu vào của nó là những luồng dữ liệu không bao giờ kết thúc. TRONG this case, a job is never complete, because at any time there may still be more work coming in. We shall see that stream and batch processing are similar in some respects, but the assumption of unbounded streams also changes a lot about how we build systems.

### References

\[1\] Jeffrey Dean and Sanjay Ghemawat: “MapReduce: Simplified Data Processing on Large Clusters,” at *6th USENIX Symposium on Operating System Design and Imple‐* *mentation* (OSDI), December 2004.

\[2\] Joel Spolsky: “The Perils of JavaSchools,” *joelonsoftware.com*, December 25, 2005.

\[3\] Shivnath Babu and Herodotos Herodotou: “Massively Parallel Databases and MapReduce Systems,” *Foundations and Trends in Databases*, volume 5, number 1, pages 1–104, November 2013. doi:10.1561/1900000036 \[4\] David J. DeWitt and Michael Stonebraker: “MapReduce: A Major Step Back‐ wards,” originally published at *databasecolumn.vertica.com*, January 17, 2008.

\[5\] Henry Robinson: “The Elephant Was a Trojan Horse: On the Death of Map- Reduce at Google,” *the-paper-trail.org*, June 25, 2014.

\[6\] “The Hollerith Machine,” United States Census Bureau, *census.gov*.

\[7\] “IBM 82, 83, and 84 Sorters Reference Manual,” Edition A24-1034-1, Interna‐ tional Business Machines Corporation, July 1962.

\[8\] Adam Drake: “Command-Line Tools Can Be 235x Faster than Your Hadoop Cluster,” *aadrake.com*, January 25, 2014.

\[9\] “GNU Coreutils 8.23 Documentation,” Free Software Foundation, Inc., 2014.

\[10\] Martin Kleppmann: “Kafka, Samza, and the Unix Philosophy of Distributed Data,” *martin.kleppmann.com*, August 5, 2015.

\[11\] Doug McIlroy: Internal Bell Labs memo, October 1964. Cited in: Dennis M. Richie: “Advice from Doug McIlroy,” *cm.bell-labs.com*.

\[12\] M. D. McIlroy, E. N. Pinson, and B. A. Tague: “UNIX Time-Sharing System: Foreword,” *The Bell System Technical Journal*, volume 57, number 6, pages 1899– 1904, July 1978.

\[13\] Eric S. Raymond: *The Art of UNIX Programming*. Addison-Wesley, 2003. ISBN: 978-0-13-142901-7 \[14\] Ronald Duncan: “Text File Formats – ASCII Delimited Text – Not CSV or TAB Delimited Text,” *ronaldduncan.wordpress.com*, October 31, 2009.

\[15\] Alan Kay: “Is ‘Software Engineering’ an Oxymoron?,” *tinlizzie.org*.

\[16\] Martin Fowler: “InversionOfControl,” *martinfowler.com*, ngày 26 tháng 6 năm 2005.

\[17\] Daniel J. Bernstein: “Hai bộ mô tả tệp cho ổ cắm,” *cr.yp.to*.

\[18\] Rob Pike và Dennis M. Ritchie: “Kiến trúc Styx cho các hệ thống phân tán,” *Tạp* *chí kỹ thuật Bell Labs*, tập 4, số 2, trang 146–152, tháng 4 năm 1999.

\[19\] Sanjay Ghemawat, Howard Gobioff và Shun-Tak Leung: “Hệ thống tệp của Google,” tại  *Hội nghị chuyên đề ACM lần thứ 19 về Nguyên tắc hệ điều hành* (SOSP), tháng 10 năm 2003. doi:10.1145/945445.945450 \[20\] Michael Ovsiannikov, Silvius Rus, Damian Reeves, và những người khác: “Hệ thống tệp Quantcast,”  *Kỷ yếu của VLDB Endowment*, tập 6, số 11, trang 1092– 1101, tháng 8 năm 2013. doi:10.14778/2536222.2536234 \[21\] “Tài liệu dành cho nhà phát triển OpenStack Swift 2.6.1,” OpenStack Foundation, *docs.openstack.org*, tháng 3 năm 2016.

\[22\] Zhe Zhang, Andrew Wang, Kai Zheng, và những người khác: “Giới thiệu về Mã hóa xóa HDFS trong Apache Hadoop,” *blog.cloudera.com*, ngày 23 tháng 9 năm 2015. \[23\] Peter Cnudde: “Hadoop tròn 10 tuổi,” *yahoohadoop.tumblr.com*, ngày 5 tháng 2 năm 2016.

\[24\] Eric Baldeschwieler: “Suy nghĩ về HDFS so với các công nghệ lưu trữ khác,” *hortonworks.com*, ngày 25 tháng 7 năm 2012.

\[25\] Brendan Gregg: “Manta: Unix Meets Map Giảm,” *dtrace.org*, ngày 25 tháng 6 năm 2013.

\[26\] Tom White:  *Hadoop: Hướng dẫn dứt khoát*, ấn bản thứ 4.  O'Reilly Media, 2015. ISBN: 978-1-491-90163-2 \[27\] Jim N. Gray: “Kinh tế máy tính phân tán,” Báo cáo công nghệ nghiên cứu của Microsoft MSR-TR-2003-24, tháng 3 năm 2003.

\[28\] Márton Trencséni: “Luigi vs Airflow vs Pinball,”  *bytepawn.com*, ngày 6 tháng 2 năm 2016.

\[29\] Roshan Sumbaly, Jay Kreps và Sam Shah: “Hệ sinh thái 'Dữ liệu lớn' tại LinkedIn," tại  *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIGMOD), tháng 7 năm 2013. doi:10.1145/2463676.2463707 \[30\] Alan F. Gates, Olga Natkovich, Shubham Chopra, và những người khác: “Xây dựng hệ thống luồng dữ liệu cấp cao trên bản đồ-Giảm thiểu: Trải nghiệm của lợn,” tại *Hội nghị quốc tế lần thứ 35 về cơ sở dữ liệu rất lớn* (VLDB), tháng 8 năm 2009.

\[31\] Ashish Suchoo, Joydeep Sen Sarma, Namit Jain, và những người khác: “Hive – Kho dữ liệu quy mô Petabyte sử dụng Hadoop,” tại  *Hội nghị quốc tế về kỹ thuật dữ* *liệu của IEEE lần thứ 26* (ICDE), tháng 3 năm 2010. doi:10.1109/ICDE.2010.5447738 \[32\] “Hướng dẫn sử dụng Cascading 3.0,” Concurrent, Inc., *docs.cascading.org*, tháng 1 năm 2016.

\[33\] “Hướng dẫn sử dụng Apache Crunch,” Tổ chức phần mềm Apache, *crunch.apache.org*.

\[34\] Craig Chambers, Ashish Raniwala, Frances Perry và cộng sự: “FlumeJava: Đường ống song song dữ liệu dễ dàng, hiệu quả,” tại  *Hội nghị ACM SIGPLAN lần* *thứ 31 về thiết kế và triển khai ngôn ngữ lập trình* (PLDI), tháng 6 năm 2010. doi: 10.1145/1806596.1806638 \[35\] Jay Kreps: “Tại sao Bang địa phương là nguyên thủy cơ bản trong xử lý luồng,” *oreilly.com*, ngày 31 tháng 7 năm 2014.

\[36\] Martin Kleppmann: “Suy nghĩ lại về bộ nhớ đệm trong ứng dụng web,” *martin.klepp‐ mann.com*, ngày 1 tháng 10 năm 2012.

\[37\] Mark Grover, Ted Malaska, Jonathan Seidman và Gwen Shapira:  *Kiến trúc ứng* *dụng Hadoop*. O'Reilly Media, 2015. ISBN: 978-1-491-90004-8 \[38\] Philippe Ajoux, Nathan Bronson, Sanjeev Kumar, và những người khác: “Những thách thức trong việc áp dụng tính nhất quán mạnh mẽ hơn ở quy mô,” tại *Hội thảo USENIX lần thứ 15 về các chủ đề nóng trong hệ điều hành* (HotOS), tháng 5 năm 2015. \[39\] Sriranjan Manjunath: “Tham gia sai lệch,” *wiki.apache.org*, 2009.

\[40\] David J. DeWitt, Jeffrey F. Naughton, Donovan A. Schneider và S. Seshadri: “Xử lý nghiêng thực tế trong các liên kết song song,” tại *Hội nghị quốc tế lần thứ 18* *về cơ sở dữ liệu rất lớn* (VLDB), tháng 8 năm 1992.

\[41\] Marcel Kornacker, Alexander Behm, Victor Bittorf, và những người khác: “Impala: Một công cụ SQL mã nguồn mở, hiện đại cho Hadoop,” tại  *Hội nghị hai* *năm một lần lần thứ 7 về nghiên cứu hệ thống dữ liệu đổi mới* (CIDR), tháng 1 năm 2015. \[42\] Matthieu Monsch: “PalDB nguồn mở, một người bạn đồng hành nhẹ để lưu trữ dữ liệu phụ,” *engineering.linkedin.com*, ngày 26 tháng 10 năm 2015.

\[43\] Daniel Peng và Frank Dabek: “Xử lý gia tăng quy mô lớn bằng cách sử dụng các giao dịch và thông báo phân tán,” tại *hội nghị USENIX lần thứ 9 về Thiết kế và triển* *khai hệ điều hành* (OSDI), tháng 10 năm 2010.

\[44\] ““Hướng dẫn sử dụng Cloudera Search,” Cloudera, Inc., tháng 9 năm 2015.

\[45\] Lili Wu, Sam Shah, Sean Choi, và những người khác: “Bản đồ duyệt: Lọc cộng tác tại LinkedIn,” tại  *Hội thảo lần thứ 6 về Hệ thống gợi ý và Web xã hội* (RSWeb), tháng 10 năm 2014.

\[46\] Roshan Sumbaly, Jay Kreps, Lei Gao, và cộng sự: “Cung cấp dữ liệu tính toán hàng loạt quy mô lớn với Dự án Voldemort,” tại  *Hội nghị USENIX lần thứ 10 về* *Công nghệ tệp và lưu trữ* (FAST), tháng 2 năm 2012.

\[47\] Varun Sharma: “Terpin tìm nguồn mở: Hệ thống phục vụ cho dữ liệu được tạo hàng loạt,” *engineering.pinterest.com*, ngày 14 tháng 9 năm 2015.

\[48\] Nathan Marz: “ElephantDB,” *slideshare.net*, ngày 30 tháng 5 năm 2011.

\[49\] Jean-Daniel (JD) Cryans: “Cách thực hiện: Sử dụng tính năng tải hàng loạt HBase và lý do,” *blog.cloudera.com*, ngày 27 tháng 9 năm 2013.

\[50\] Nathan Marz: “Cách đánh bại Định lý CAP,” *nathanmarz.com*, ngày 13 tháng 10 năm 2011.

\[51\] Molly Bartlett Dishman và Martin Fowler: “Kiến trúc linh hoạt,” tại  *Hội nghị* *Kiến trúc Phần mềm O'Reilly*, tháng 3 năm 2015.

\[52\] David J. DeWitt và Jim N. Gray: “Hệ thống cơ sở dữ liệu song song: Tương lai của hệ thống cơ sở dữ liệu hiệu suất cao,”  *Communications of the ACM*, tập 35, số 6, trang 85–98, tháng 6 năm 1992. doi:10.1145/129888.129894 \[53\] Jay Kreps: “Nhưng việc thuê nhiều người thực sự rất khó khăn,” tweet-storm, *twitter.com*, ngày 31 tháng 10 năm 2014.

\[54\] Jeffrey Cohen, Brian Dolan, Mark Dunlap, và những người khác: “Kỹ năng MAD: Thực hành phân tích mới cho dữ liệu lớn,”  *Kỷ yếu của VLDB Endowment*, tập 2, số 2, trang 1481–1492, tháng 8 năm 2009. doi:10.14778/1687553.1687576 \[55\] Ignacio Terrizzano, Peter Schwarz, Mary Roth và John E. Colino: “Tranh chấp dữ liệu: Hành trình đầy thử thách từ nơi hoang dã đến vùng hồ,” tại *Hội nghị hai năm* *một lần lần thứ 7 về nghiên cứu hệ thống dữ liệu đổi mới* (CIDR), tháng 1 năm 2015.

\[56\] Paige Roberts: “Đối với lược đồ khi đọc hoặc đối với lược đồ khi ghi, đó là câu hỏi về hồ dữ liệu của Hadoop,” *adaptivesystemsinc.com*, ngày 2 tháng 7 năm 2015.

\[57\] Bobby Johnson và Joseph Adler: “Nguyên tắc Sushi: Dữ liệu thô tốt hơn,” tại *Strata+Hadoop World*, tháng 2 năm 2015.

\[58\] Vinod Kumar Vavilapalli, Arun C. Murthy, Chris Douglas, và cộng sự: “Apache Hadoop YARN: Yet Another Resource Negotiator,” tại  *Hội nghị chuyên đề ACM lần* *thứ 4 về Điện toán đám mây* (SoCC), tháng 10 năm 2013. doi:10.1145/2523616.2523633 \[59\] Abhishek Verma, Luis Pedrosa, Madhukar Korupolu, và những người khác: “Quản lý cụm quy mô lớn tại Google với Borg,” tại  *Hội nghị châu Âu lần thứ 10 về* *hệ thống máy tính* (EuroSys), tháng 4 năm 2015. doi:10.1145/2741948.2741964 \[60\] Malte Schwarzkopf: “Sự phát triển của kiến trúc lập lịch cụm,” *firma- ment.io*, ngày 9 tháng 3 năm 2016.

\[61\] Matei Zaharia, Mosharaf Chowdhury, Tathagata Das, và những người khác: “Bộ dữ liệu phân tán có khả năng phục hồi: Sự trừu tượng có khả năng chịu lỗi đối với tính toán cụm trong bộ nhớ,” tại  *Hội nghị chuyên đề USENIX lần thứ 9 về Thiết kế* *và triển khai hệ thống nối mạng* (NSDI), tháng 4 năm 2012.

\[62\] Holden Karau, Andy Konwinski, Patrick Wendell và Matei Zaharia: *Học Spark*. O'Reilly Media, 2015. ISBN: 978-1-449-35904-1

\[63\] Bikas Saha và Hitesh Shah: “Apache Tez: Tăng tốc xử lý truy vấn Hadoop,” tại *Hội nghị thượng đỉnh Hadoop*, tháng 6 năm 2014.

\[64\] Bikas Saha, Hitesh Shah, Siddharth Seth, và những người khác: “Apache Tez: Khung hợp nhất cho việc lập mô hình và xây dựng các ứng dụng xử lý dữ liệu,” tại *Hội nghị quốc tế về quản lý dữ liệu ACM* (SIGMOD), tháng 6 năm 2015. doi: 10.1145/2723372.2742790 \[65\] Kostas Tzoumas: “Apache Flink: API, Thời gian chạy và Lộ trình dự án,” *slide‐share.net*, ngày 14 tháng 1 năm 2015.

\[66\] Alexander Alexandrov, Rico Bergmann, Stephan Ewen, và cộng sự: “Nền tảng địa tầng cho phân tích dữ liệu lớn,”  *Tạp chí VLDB*, tập 23, số 6, trang 939–964, tháng 5 năm 2014. doi:10.1007/s00778-014-0357-y \[67\] Michael Isard, Mihai Budiu, Yuan Yu, và cộng sự: “Dryad: Các chương trình song song dữ liệu phân tán từ các khối xây dựng tuần tự,” tại  *Hội nghị châu Âu về hệ* *thống máy tính* (EuroSys), tháng 3 năm 2007. doi:10.1145/1272996.1273005 \[68\] Daniel Warneke và Odej Kao: “Nphele: Xử lý dữ liệu song song hiệu quả trên đám mây,” tại *Hội thảo lần thứ 2 về Điện toán nhiều tác vụ trên lưới và siêu máy tính* (MTAGS), tháng 11 năm 2009. doi:10.1145/1646468.1646476 \[69\] Lawrence Page, Sergey Brin, Rajeev Motwani và Terry Winograd: “Xếp hạng trích dẫn PageRank: Mang lại trật tự cho Web,” Báo cáo kỹ thuật của Stanford InfoLab 422, 1999.

\[70\] Leslie G. Valiant: “Mô hình bắc cầu cho tính toán song song,”  *Truyền thông* *của ACM*, tập 33, số 8, trang 103–111, tháng 8 năm 1990. doi: 10.1145/79173.79181

\[71\] Stephan Ewen, Kostas Tzoumas, Moritz Kaufmann và Volker Markl: “Quay các luồng dữ liệu lặp lại nhanh,”  *Kỷ yếu của VLDB Endowment*, tập 5, số 11, trang 1268-1279, tháng 7 năm 2012. doi:10.14778/2350229.2350245 \[72\] Grzegorz Malewicz, Matthew H. Austern, Aart J. C. Bik, và cộng sự: “Pregel: Một hệ thống xử lý đồ thị quy mô lớn,” tại *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIGMOD), tháng 6 năm 2010. doi:10.1145/1807167.1807184 \[73\] Frank McSherry, Michael Isard và Derek G. Murray: “Khả năng mở rộng! Nhưng với CHI PHÍ bao nhiêu?” tại  *Hội thảo USENIX lần thứ 15 về các chủ đề* *nóng trong hệ điều hành* (HotOS), tháng 5 năm 2015.

\[74\] Ionel Gog, Malte Schwarzkopf, Natacha Crooks, và cộng sự: “Người lính ngự lâm: Tất cả vì một, Một vì tất cả trong hệ thống xử lý dữ liệu,” tại *Hội nghị châu Âu* *lần thứ 10 về hệ thống máy tính* (EuroSys), tháng 4 năm 2015. doi:10.1145/2741948.2741968

\[75\] Aapo Kyrola, Guy Blelloch và Carlos Guestrin: “GraphChi: Tính toán đồ thị quy mô lớn chỉ trên PC,” tại  *Hội nghị chuyên đề USENIX lần thứ 10 về Thiết kế và triển* *khai hệ điều hành* (OSDI), tháng 10 năm 2012.

\[76\] Andrew Lenharth, Donald Nguyen, và Keshav Pingali: “Phân tích đồ thị song song,” *Truyền thông của ACM*, tập 59, số 5, trang 78–87, tháng 5 năm 2016. doi: 10.1145/2901919 \[77\] Fabian Hüske: “Nhìn trộm vào Phòng Động cơ của Apache Flink,” *flink.apache.org*, ngày 13 tháng 3 năm 2015.

\[78\] Mostafa Mokhtar: “Tổng quan về kỹ thuật của Trình tối ưu hóa dựa trên chi phí (CBO) Hive 0,14,” *hortonworks.com*, ngày 2 tháng 3 năm 2015.

\[79\] Michael Armbrust, Reynold S Xin, Cheng Lian, và cộng sự: “Spark SQL: Xử lý dữ liệu quan hệ trong Spark,” tại *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIGMOD), tháng 6 năm 2015. doi:10.1145/2723372.2742797 \[80\] Daniel Blazevski: “Trồng cây tứ giác cho Apache Flink,” *Insightdataengineering.com*, ngày 25 tháng 3 năm 2016.

\[81\] Tom White: “Bộ công cụ phân tích bộ gen: Hiện đang sử dụng Apache Spark để xử lý dữ liệu,” *blog.cloudera.com*, ngày 6 tháng 4 năm 2016.

![Hình](/img/p460-96.jpg)

