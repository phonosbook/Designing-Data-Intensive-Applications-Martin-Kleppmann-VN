---
title: "CHAPTER 8 Rắc rối với hệ thống phân tán"
---

# CHAPTER 8 Rắc rối với hệ thống phân tán

*Này tôi vừa gặp bạn* *Mạng bị lag* *Nhưng đây là dữ liệu của tôi* *Vậy nên hãy lưu trữ nó* —Kyle Kingsbury, *Carly Rae Jepsen và sự nguy hiểm của việc phân vùng mạng* (2013)

Một chủ đề lặp đi lặp lại trong vài chương trước là cách các hệ thống xử lý những sai sót.  Ví dụ: chúng tôi đã thảo luận về chuyển đổi dự phòng bản sao (“Xử lý sự cố ngừng hoạt động của nút” trên trang 156), độ trễ sao chép (“Các vấn đề về độ trễ sao chép” trên trang 161) và kiểm soát đồng tiền cho các giao dịch (“Mức cô lập yếu” trên trang 233). Khi chúng ta hiểu được các trường hợp khó khăn khác nhau có thể xảy ra trong các hệ thống thực, chúng ta sẽ xử lý chúng tốt hơn.

Tuy nhiên, dù đã nói rất nhiều về lỗi lầm nhưng những chương gần đây vẫn quá lạc quan. Thực tế thậm chí còn đen tối hơn. Bây giờ chúng ta sẽ biến sự bi quan của mình lên mức tối đa và cho rằng bất cứ điều gì *có thể* sai đều *sẽ* sai.i (Những người vận hành hệ thống có kinh nghiệm sẽ nói với bạn rằng đó là một giả định hợp lý. Nếu bạn hỏi một cách tế nhị, họ có thể kể cho bạn nghe một số câu chuyện đáng sợ trong khi đang vuốt ve vết sẹo của những trận chiến trong quá khứ.)

Làm việc với các hệ thống phân tán về cơ bản khác với việc viết phần mềm trên một máy tính duy nhất—và sự khác biệt chính là có rất nhiều cách mới và thú vị để khiến mọi thứ đi sai hướng \[1, 2\]. Trong chương này, chúng ta sẽ tìm hiểu những vấn đề nảy sinh trong thực tế và hiểu biết về những điều chúng ta có thể và không thể dựa vào.

i. With one exception: we will assume that faults are *non-Byzantine* (see “Byzantine Faults” on page 304).

Cuối cùng, nhiệm vụ của chúng tôi với tư cách là kỹ sư là xây dựng các hệ thống thực hiện công việc của họ (tức là đáp ứng những đảm bảo mà người dùng đang mong đợi), bất chấp mọi thứ không ổn. Trong Chương 9, chúng ta sẽ xem xét một số ví dụ về thuật toán có thể cung cấp những đảm bảo như vậy trong hệ thống phân tán. Nhưng trước tiên, trong chương này, chúng ta phải hiểu những thách thức mà chúng ta đang phải đối mặt. Chương này là một cái nhìn tổng quan đầy bi quan và đáng buồn về những điều có thể xảy ra sai sót trong một hệ thống phân tán. Chúng tôi sẽ xem xét các vấn đề với mạng (“Mạng không đáng tin cậy” trên trang 277); các vấn đề về đồng hồ và thời gian (“Đồng hồ không đáng tin cậy” ở trang 287);  và chúng ta sẽ thảo luận xem chúng có thể tránh được ở mức độ nào.  Hậu quả của tất cả những vấn đề này là làm mất phương hướng, vì vậy chúng ta sẽ khám phá cách suy nghĩ về trạng thái của một hệ thống phân tán và cách suy luận về những điều đã xảy ra (“Kiến thức, Sự thật và Dối trá” trên trang 300). **Lỗi và hư hỏng một phần** Khi bạn viết một chương trình trên một máy tính, nó thường hoạt động theo một cách khá dễ đoán: hoặc nó hoạt động hoặc không. Phần mềm có lỗi có thể khiến máy tính trông có vẻ như "có một ngày tồi tệ" (một sự cố thường được khắc phục bằng cách khởi động lại), nhưng đó chủ yếu chỉ là hậu quả của phần mềm được viết kém.

Không có lý do cơ bản nào khiến phần mềm trên một máy tính lại không ổn định: khi phần cứng hoạt động bình thường, cùng một thao tác luôn tạo ra cùng một kết quả (nó *có tính quyết định*). Nếu có sự cố phần cứng (ví dụ: hỏng bộ nhớ hoặc đầu nối lỏng), hậu quả thường là lỗi toàn bộ hệ thống (ví dụ: hoảng loạn hạt nhân, “màn hình xanh chết chóc”, không khởi động được).  Một máy tính cá nhân có phần mềm tốt thường có đầy đủ chức năng hoặc bị hỏng hoàn toàn, nhưng không có gì ở giữa.

Đây là một sự lựa chọn có chủ ý trong thiết kế máy tính: nếu xảy ra lỗi bên trong, chúng tôi muốn máy tính bị hỏng hoàn toàn hơn là trả về kết quả sai, vì kết quả sai rất khó xử lý và khó hiểu. Do đó, máy tính che giấu thực tế vật lý mờ mà chúng được triển khai trên đó và trình bày một mô hình hệ thống lý tưởng hóa hoạt động với sự hoàn hảo về mặt toán học.  Một lệnh CPU luôn thực hiện điều tương tự;  nếu bạn ghi một số dữ liệu vào bộ nhớ hoặc đĩa, dữ liệu đó vẫn còn nguyên và không bị hỏng ngẫu nhiên. Mục tiêu thiết kế tính toán luôn chính xác này bắt nguồn từ chiếc máy tính kỹ thuật số đầu tiên \[3\].

Khi bạn viết phần mềm chạy trên nhiều máy tính, được kết nối bằng mạng, tình hình về cơ bản sẽ khác.  Trong các hệ thống phân tán, chúng ta không còn hoạt động theo mô hình hệ thống lý tưởng hóa nữa—chúng ta không có lựa chọn nào khác ngoài việc đối mặt với thực tế hỗn loạn của thế giới vật chất. Và trong thế giới vật chất, có rất nhiều điều có thể xảy ra sai sót, như được minh họa bằng giai thoại này \[4\]:

Theo kinh nghiệm hạn chế của mình, tôi đã xử lý các phân vùng mạng tồn tại lâu dài trong một trung tâm dữ liệu (DC), lỗi PDU \[bộ phân phối điện\], lỗi công tắc, lỗi mất điện ngẫu nhiên của toàn bộ giá đỡ, lỗi đường trục toàn bộ DC, lỗi nguồn toàn bộ DC và một người lái xe bị hạ đường huyết đã đâm chiếc xe bán tải Ford của mình vào hệ thống HVAC \[sưởi ấm, thông gió và điều hòa không khí\] của DC. Và tôi thậm chí không phải là một người hoạt động.

—Coda Hale

Trong một hệ thống phân tán, có thể có một số bộ phận của hệ thống bị hỏng theo cách nào đó không thể đoán trước được, mặc dù các bộ phận khác của hệ thống vẫn hoạt động tốt. Điều này được gọi là *lỗi một phần*. Khó khăn là các lỗi cục bộ *không* *xác định*: nếu bạn cố gắng làm bất cứ điều gì liên quan đến nhiều nút và mạng, đôi khi nó có thể hoạt động và đôi khi thất bại không thể đoán trước.  Như chúng ta sẽ thấy, bạn thậm chí có thể không  *biết* liệu điều gì đó có thành công hay không, vì thời gian để một tin nhắn truyền qua mạng cũng không mang tính quyết định!

Tính không xác định này và khả năng xảy ra lỗi một phần là nguyên nhân khiến hệ thống phân tán khó hoạt động \[5\].

### Điện toán đám mây và siêu máy tính

Có nhiều triết lý về cách xây dựng hệ thống máy tính quy mô lớn:

- Ở một đầu của thang đo là lĩnh vực *điện toán hiệu năng cao* (HPC). Các siêu máy tính với hàng nghìn CPU thường được sử dụng cho các nhiệm vụ tính toán khoa học chuyên sâu về tính toán, chẳng hạn như dự báo thời tiết hoặc động lực học phân tử (mô phỏng chuyển động của các nguyên tử và phân tử).
- Ở một thái cực khác là *điện toán đám mây*, vốn không được xác định rõ ràng \[6\] nhưng thường được liên kết với các trung tâm dữ liệu nhiều người thuê, các máy tính phổ thông được kết nối với mạng IP (thường là Ethernet), phân bổ tài nguyên linh hoạt/theo yêu cầu và thanh toán theo đồng hồ đo.
- Các trung tâm dữ liệu doanh nghiệp truyền thống nằm ở đâu đó giữa những thái cực này.

Với những triết lý này, có những cách tiếp cận rất khác nhau để xử lý lỗi.  Trong siêu máy tính, một công việc thường kiểm tra trạng thái tính toán của nó để lưu trữ lâu bền theo thời gian. Nếu một nút bị lỗi, giải pháp phổ biến là dừng toàn bộ khối lượng công việc của cụm. Sau khi nút bị lỗi được sửa chữa, quá trình tính toán được khởi động lại từ điểm kiểm tra cuối cùng \[7, 8\].  Do đó, siêu máy tính giống một máy tính một nút hơn là một hệ thống phân tán: nó xử lý lỗi một phần bằng cách để nó leo thang thành lỗi hoàn toàn—nếu bất kỳ phần nào của hệ thống bị lỗi, cứ để mọi thứ bị hỏng (như lỗi kernel hoảng loạn trên một máy duy nhất).

Trong cuốn sách này, chúng tôi tập trung vào các hệ thống triển khai dịch vụ internet, thường trông rất khác so với siêu máy tính:

**Faults and Partial Failures** **|** **275**

- Nhiều ứng dụng liên quan đến Internet  *trực tuyến*, theo nghĩa là chúng cần có khả năng phục vụ người dùng với độ trễ thấp bất cứ lúc nào. Việc làm cho dịch vụ không khả dụng—ví dụ: dừng cụm để sửa chữa—là không thể chấp nhận được.  Ngược lại, các công việc ngoại tuyến (hàng loạt) như mô phỏng thời tiết có thể bị dừng và khởi động lại với tác động khá thấp.
- Siêu máy tính thường được xây dựng từ phần cứng chuyên dụng, trong đó mỗi nút khá đáng tin cậy và các nút giao tiếp thông qua bộ nhớ dùng chung và truy cập bộ nhớ trực tiếp từ xa (RDMA). Mặt khác, các nút trong dịch vụ đám mây được xây dựng từ máy móc thông thường, có thể cung cấp hiệu suất tương đương với chi phí thấp hơn do tính kinh tế của quy mô nhưng cũng có tỷ lệ thất bại cao hơn.
- Các mạng trung tâm dữ liệu lớn thường dựa trên IP và Ethernet, được sắp xếp theo cấu trúc liên kết Clos để cung cấp băng thông chia đôi cao \[9\].  Siêu máy tính thường sử dụng các cấu trúc liên kết mạng chuyên dụng, chẳng hạn như lưới và hình xuyến đa chiều \[10\], mang lại hiệu suất tốt hơn cho khối lượng công việc HPC với các mẫu giao tiếp đã biết.
- Hệ thống càng lớn thì khả năng một trong các thành phần của nó bị hỏng càng cao.  Theo thời gian, những thứ bị hỏng sẽ được sửa chữa và những thứ mới sẽ bị hỏng, nhưng trong một hệ thống có hàng nghìn nút, thật hợp lý khi cho rằng *thứ* *gì đó* luôn bị hỏng \[7\].  Khi chiến lược xử lý lỗi chỉ đơn giản là từ bỏ, một hệ thống lớn có thể sẽ mất rất nhiều thời gian để khắc phục lỗi thay vì thực hiện công việc hữu ích \[8\].
- Nếu hệ thống có thể chấp nhận các nút bị lỗi và vẫn tiếp tục hoạt động tổng thể thì đó là một tính năng rất hữu ích cho hoạt động và bảo trì: ví dụ: bạn có thể thực hiện nâng cấp luân phiên (xem Chương 4), khởi động lại từng nút một trong khi dịch vụ tiếp tục phục vụ người dùng mà không bị gián đoạn.  Trong môi trường đám mây, nếu một máy ảo hoạt động không tốt, bạn có thể tắt nó và yêu cầu một máy mới (hy vọng rằng máy mới sẽ nhanh hơn).
- Trong triển khai được phân bổ theo địa lý (giữ dữ liệu gần với người dùng của bạn về mặt địa lý để giảm độ trễ truy cập), rất có thể việc liên lạc được thực hiện qua internet, tốc độ chậm và không đáng tin cậy so với mạng cục bộ.  Các siêu máy tính thường cho rằng tất cả các nút của chúng đều ở gần nhau.

Nếu muốn hệ thống phân tán hoạt động, chúng ta phải chấp nhận khả năng xảy ra lỗi một phần và xây dựng cơ chế chịu lỗi vào phần mềm.  Nói cách khác, chúng ta cần xây dựng một hệ thống đáng tin cậy từ những thành phần không đáng tin cậy. (Như đã thảo luận trong “Độ tin cậy” ở trang 6, không có cái gọi là độ tin cậy hoàn hảo, vì vậy chúng ta cần hiểu rõ giới hạn của những gì chúng ta có thể hứa hẹn một cách thực tế.) Ngay cả trong các hệ thống nhỏ hơn chỉ bao gồm một vài nút, điều quan trọng là phải nghĩ đến lỗi từng phần.  Trong một hệ thống nhỏ, rất có thể hầu hết các thành phần đều hoạt động chính xác trong hầu hết thời gian. Tuy nhiên, sớm hay muộn, một phần nào đó của hệ thống *sẽ* bị lỗi và phần mềm sẽ phải xử lý bằng cách nào đó. Việc xử lý lỗi phải là một phần của thiết kế phần mềm và bạn (với tư cách là người vận hành phần mềm) cần biết hành vi nào sẽ xảy ra từ phần mềm trong trường hợp xảy ra lỗi.

Sẽ là không khôn ngoan nếu cho rằng lỗi lầm là rất hiếm và chỉ đơn giản là hy vọng điều tốt nhất. Điều quan trọng là phải xem xét một loạt các lỗi có thể xảy ra—thậm chí cả những lỗi khá khó xảy ra—và tạo ra những tình huống như vậy một cách giả tạo trong môi trường thử nghiệm của bạn để xem điều gì sẽ xảy ra. Trong các hệ thống phân tán, sự nghi ngờ, bi quan và hoang tưởng sẽ được đền đáp.

**Xây dựng một hệ thống đáng tin cậy từ các thành phần không đáng tin cậy** Bạn có thể thắc mắc liệu điều này có hợp lý không—theo trực giác, có vẻ như một hệ thống chỉ có thể đáng tin cậy bằng thành phần kém tin cậy nhất của nó (*liên kết yếu* *nhất* của nó). Đây không phải là trường hợp: trên thực tế, việc xây dựng một hệ thống đáng tin cậy hơn từ cơ sở cơ bản kém tin cậy hơn là một ý tưởng cũ trong điện toán \[11\]. Ví dụ:

- Mã sửa lỗi cho phép dữ liệu số được truyền chính xác qua kênh liên lạc mà đôi khi bị sai một số bit, ví dụ do nhiễu sóng vô tuyến trên mạng không dây \[12\].
- IP (Giao thức Internet) không đáng tin cậy: nó có thể loại bỏ, trì hoãn, sao chép hoặc sắp xếp lại các gói.  TCP (Giao thức điều khiển truyền dẫn) cung cấp lớp truyền tải đáng tin cậy hơn trên IP: nó đảm bảo rằng các gói bị thiếu sẽ được truyền lại, loại bỏ các gói trùng lặp và các gói được tập hợp lại theo thứ tự chúng được gửi.

Mặc dù hệ thống có thể đáng tin cậy hơn các bộ phận cơ bản của nó nhưng luôn có giới hạn về mức độ tin cậy của nó. Ví dụ: mã sửa lỗi có thể xử lý một số lượng nhỏ lỗi bit đơn, nhưng nếu tín hiệu của bạn bị nhiễu do nhiễu thì sẽ có giới hạn cơ bản về lượng dữ liệu bạn có thể nhận được qua kênh liên lạc của mình \[13\]. TCP có thể che giấu việc mất gói, sao chép và sắp xếp lại gói tin với bạn, nhưng nó không thể loại bỏ sự chậm trễ trong mạng một cách kỳ diệu. Mặc dù hệ thống cấp cao hơn đáng tin cậy hơn không phải là hoàn hảo, nhưng nó vẫn hữu ích vì nó xử lý được một số lỗi phức tạp ở cấp độ thấp và do đó, các lỗi còn lại thường dễ dàng giải quyết và giải quyết hơn. Chúng ta sẽ tìm hiểu sâu hơn về vấn đề này ở phần “Lập luận từ đầu đến cuối” ở trang 519.

### Mạng không đáng tin cậy

Như đã thảo luận trong phần giới thiệu Phần II, các hệ thống phân tán mà chúng tôi tập trung vào trong cuốn sách này là *các hệ thống không chia sẻ gì*: tức là một loạt các máy được kết nối bằng mạng. Mạng là cách duy nhất mà các máy đó có thể giao tiếp—chúng tôi giả định rằng mỗi

**Unreliable Networks** **|** **277** máy có bộ nhớ và ổ đĩa riêng và một máy không thể truy cập vào bộ nhớ hoặc ổ đĩa của máy khác (ngoại trừ việc đưa ra yêu cầu đối với một dịch vụ qua mạng).

Không chia sẻ gì không phải là cách duy nhất để xây dựng hệ thống, nhưng nó đã trở thành cách tiếp cận chiếm ưu thế để xây dựng các dịch vụ internet, vì một số lý do: nó tương đối rẻ vì không yêu cầu phần cứng đặc biệt, nó có thể sử dụng các dịch vụ điện toán đám mây được hàng hóa hóa và có thể đạt được độ tin cậy cao thông qua dự phòng trên nhiều trung tâm dữ liệu phân bố theo địa lý.

Internet và hầu hết các mạng nội bộ trong trung tâm dữ liệu (thường là Ethernet) là *mạng gói không đồng bộ*. Trong loại mạng này, một nút có thể gửi tin nhắn (một gói) đến một nút khác, nhưng mạng không đưa ra đảm bảo nào về thời điểm nó sẽ đến hoặc liệu nó có đến hay không.  Nếu bạn gửi một yêu cầu và mong nhận được phản hồi, nhiều lỗi có thể xảy ra (một số lỗi được minh họa trong Hình 8-1):

1. Yêu cầu của bạn có thể đã bị mất (có thể ai đó đã rút cáp mạng).
2. Yêu cầu của bạn có thể phải xếp hàng chờ và sẽ được gửi sau (có thể mạng hoặc người nhận bị quá tải).
3. Nút từ xa có thể đã bị lỗi (có thể nó bị hỏng hoặc bị tắt nguồn).
4. Nút từ xa có thể đã tạm thời ngừng phản hồi (có thể nó đang trải qua một khoảng thời gian tạm dừng thu thập rác kéo dài; xem “Tạm dừng quá trình” trên trang 295), nhưng nó sẽ bắt đầu phản hồi lại sau đó.
5. Nút từ xa có thể đã xử lý yêu cầu của bạn nhưng phản hồi đã bị mất trên mạng (có thể bộ chuyển đổi mạng đã bị định cấu hình sai).
6. Nút từ xa có thể đã xử lý yêu cầu của bạn nhưng phản hồi bị chậm và sẽ được gửi sau (có thể mạng hoặc máy của bạn bị quá tải).

![Hình](/img/p300-76.jpg)

*Hình 8-1. Nếu bạn gửi yêu cầu và không nhận được phản hồi, bạn sẽ không thể phân* *biệt được liệu (a) yêu cầu có bị mất hay không, (b) nút từ xa bị hỏng hoặc (c) phản* *hồi bị mất.*

Người gửi thậm chí không thể biết liệu gói tin đã được gửi hay chưa: tùy chọn duy nhất là người nhận gửi tin nhắn phản hồi, do đó tin nhắn này có thể bị mất hoặc bị trì hoãn.  Những vấn đề này không thể phân biệt được trong mạng không đồng bộ: thông tin duy nhất bạn có là bạn chưa nhận được phản hồi. Nếu bạn gửi yêu cầu đến một nút khác và không nhận được phản hồi thì *không thể* cho biết lý do.

Cách thông thường để xử lý vấn đề này là *hết thời gian*: sau một thời gian bạn không còn chờ đợi nữa và cho rằng phản hồi sẽ không đến. Tuy nhiên, khi hết thời gian chờ, bạn vẫn không biết liệu nút từ xa có nhận được yêu cầu của bạn hay không (và nếu yêu cầu vẫn được xếp hàng đợi ở đâu đó, nó vẫn có thể được gửi đến người nhận, ngay cả khi người gửi đã từ bỏ nó).

## Lỗi mạng trong thực tế

Chúng ta đã xây dựng mạng máy tính trong nhiều thập kỷ - người ta có thể hy vọng rằng đến bây giờ chúng ta đã tìm ra cách làm cho chúng trở nên đáng tin cậy.  Tuy nhiên, có vẻ như chúng ta vẫn chưa thành công.

Có một số nghiên cứu có hệ thống và nhiều bằng chứng giai thoại cho thấy các sự cố mạng có thể phổ biến một cách đáng ngạc nhiên, ngay cả trong các môi trường được kiểm soát như trung tâm dữ liệu do một công ty vận hành \[14\]. Một nghiên cứu ở một trung tâm dữ liệu cỡ trung bình đã phát hiện ra khoảng 12 lỗi mạng mỗi tháng, trong đó một nửa đã ngắt kết nối một máy và một nửa đã ngắt kết nối toàn bộ giá đỡ \[15\]. Một nghiên cứu khác đã đo tỷ lệ hỏng hóc của các thành phần như bộ chuyển mạch trên giá, bộ chuyển mạch tổng hợp và bộ cân bằng tải \[16\]. Nó phát hiện ra rằng việc bổ sung thiết bị mạng dự phòng không làm giảm lỗi nhiều như bạn mong đợi, vì nó không bảo vệ khỏi lỗi của con người (ví dụ: các bộ chuyển mạch bị định cấu hình sai), vốn là nguyên nhân chính gây ra tình trạng ngừng hoạt động. Các dịch vụ đám mây công cộng như EC2 nổi tiếng là thường xuyên gặp trục trặc mạng nhất thời \[14\] và mạng trung tâm dữ liệu riêng được quản lý tốt có thể là môi trường ổn định hơn.  Tuy nhiên, không ai tránh khỏi các sự cố mạng: ví dụ, một sự cố trong quá trình nâng cấp phần mềm cho bộ chuyển mạch có thể kích hoạt cấu hình lại cấu trúc liên kết mạng, trong đó các gói mạng có thể bị trì hoãn hơn một phút \[17\]. Cá mập có thể cắn các dây cáp dưới biển và làm hỏng chúng \[18\]. Các lỗi đáng ngạc nhiên khác bao gồm giao diện mạng đôi khi làm mất tất cả các gói gửi đến nhưng gửi thành công các gói gửi đi \[19\]: chỉ vì một liên kết mạng hoạt động theo một hướng không đảm bảo rằng nó cũng hoạt động theo hướng ngược lại.

### Phân vùng mạng

Khi một phần của mạng bị cắt khỏi phần còn lại do lỗi mạng, phần đó đôi khi được gọi là *phân vùng mạng* hoặc *netsplit*. Trong cuốn sách này, chúng ta thường sử dụng thuật ngữ tổng quát hơn  *lỗi* *mạng*, để tránh nhầm lẫn với các phân vùng (phân đoạn) của hệ thống lưu trữ, như đã thảo luận trong Chương 6.

**Unreliable Networks** **|** **279**

Ngay cả khi lỗi mạng hiếm khi xảy ra trong môi trường của bạn, thì việc  *có thể* xảy ra lỗi có nghĩa là phần mềm của bạn cần có khả năng xử lý chúng. Bất cứ khi nào bất kỳ giao tiếp nào diễn ra trên mạng, nó đều có thể bị lỗi—không có cách nào khác.

Nếu việc xử lý lỗi của các lỗi mạng không được xác định và kiểm tra thì những điều xấu tùy ý có thể xảy ra: ví dụ: cụm có thể bị bế tắc và vĩnh viễn không thể phục vụ các yêu cầu, ngay cả khi mạng phục hồi \[20\] hoặc thậm chí có thể xóa tất cả dữ liệu của bạn \[21\]. Nếu phần mềm được đặt vào một tình huống không lường trước được, nó có thể tùy tiện gây ra những điều không mong đợi.

Xử lý lỗi mạng không nhất thiết có nghĩa là *dung nạp* chúng: nếu mạng của bạn thường khá đáng tin cậy thì cách tiếp cận hợp lệ có thể chỉ đơn giản là hiển thị thông báo lỗi cho người dùng trong khi mạng của bạn đang gặp sự cố. Tuy nhiên, bạn cần biết phần mềm của mình phản ứng như thế nào với các sự cố mạng và đảm bảo rằng hệ thống có thể phục hồi sau các sự cố đó. Có thể có ý nghĩa nếu cố tình kích hoạt các sự cố mạng và kiểm tra phản hồi của hệ thống (đây là ý tưởng đằng sau Chaos Monkey; xem “Độ tin cậy” trên trang 6).

## Phát hiện lỗi

Nhiều hệ thống cần tự động phát hiện các nút bị lỗi. Ví dụ:

- Bộ cân bằng tải cần ngừng gửi yêu cầu đến nút đã chết (tức là đưa nút đó *ra khỏi* *vòng quay*).
- Trong cơ sở dữ liệu phân tán có sao chép một người lãnh đạo, nếu người lãnh đạo thất bại, một trong những người theo dõi cần được thăng chức thành người lãnh đạo mới (xem “Xử lý tình trạng ngừng hoạt động của nút” trên trang 156).

Thật không may, sự không chắc chắn về mạng khiến việc biết liệu một nút có hoạt động hay không trở nên khó khăn. Trong một số trường hợp cụ thể, bạn có thể nhận được một số phản hồi để cho bạn biết rõ ràng rằng có điều gì đó không ổn:

- Nếu bạn có thể truy cập vào máy mà nút đang chạy nhưng không có tiến trình nào đang lắng nghe trên cổng đích (ví dụ: do tiến trình bị lỗi), hệ điều hành sẽ đóng hoặc từ chối các kết nối TCP một cách hữu ích bằng cách gửi gói `RST` hoặc `FIN` để trả lời. Tuy nhiên, nếu nút bị lỗi trong khi nó đang xử lý yêu cầu của bạn, bạn không có cách nào biết được nút từ xa thực sự đã xử lý bao nhiêu dữ liệu \[22\].
- Nếu một quá trình nút bị lỗi (hoặc bị quản trị viên giết) nhưng hệ điều hành của nút đó vẫn đang chạy, một tập lệnh có thể thông báo cho các nút khác về sự cố để nút khác có thể tiếp quản nhanh chóng mà không phải đợi hết thời gian chờ. Ví dụ HBase thực hiện điều này \[23\].
- Nếu có quyền truy cập vào giao diện quản lý của các bộ chuyển mạch mạng trong trung tâm dữ liệu của mình, bạn có thể truy vấn chúng để phát hiện lỗi liên kết ở cấp độ phần cứng (ví dụ: nếu máy từ xa bị tắt nguồn).  Tùy chọn này sẽ bị loại trừ nếu bạn đang kết nối qua internet hoặc nếu bạn đang ở trong trung tâm dữ liệu dùng chung mà không có quyền truy cập vào bộ chuyển mạch hoặc nếu bạn không thể truy cập giao diện quản lý do sự cố mạng.
- Nếu bộ định tuyến chắc chắn rằng địa chỉ IP mà bạn đang cố gắng kết nối không thể truy cập được thì nó có thể trả lời bạn bằng gói ICMP Destination Unreachable. Tuy nhiên, bộ định tuyến cũng không có khả năng phát hiện lỗi ma thuật—nó cũng phải chịu những hạn chế giống như những người tham gia mạng khác. Phản hồi nhanh về việc nút từ xa ngừng hoạt động rất hữu ích, nhưng bạn không thể tin tưởng vào nó. Ngay cả khi TCP xác nhận rằng gói đã được gửi, ứng dụng có thể bị lỗi trước khi xử lý gói đó. Nếu bạn muốn chắc chắn rằng một yêu cầu đã thành công, bạn cần có phản hồi tích cực từ chính ứng dụng \[24\].

Ngược lại, nếu có sự cố xảy ra, bạn có thể nhận được phản hồi lỗi ở một mức nào đó của ngăn xếp, nhưng nói chung bạn phải giả định rằng bạn sẽ không nhận được phản hồi nào cả. Bạn có thể thử lại một vài lần (TCP thử lại một cách minh bạch, nhưng bạn cũng có thể thử lại ở cấp ứng dụng), đợi hết thời gian chờ và cuối cùng tuyên bố nút đã chết nếu bạn không nhận được phản hồi trong thời gian chờ.

### Hết thời gian và độ trễ không giới hạn

Nếu thời gian chờ là cách chắc chắn duy nhất để phát hiện lỗi thì thời gian chờ là bao lâu? Thật không may là không có câu trả lời đơn giản.

Thời gian chờ lâu có nghĩa là phải chờ rất lâu cho đến khi một nút được tuyên bố là đã chết (và trong thời gian này, người dùng có thể phải đợi hoặc xem thông báo lỗi). Thời gian chờ ngắn sẽ phát hiện lỗi nhanh hơn nhưng có nguy cơ cao hơn khi tuyên bố không chính xác một nút đã chết trong khi trên thực tế, nút đó chỉ bị chậm tạm thời (ví dụ: do tải tăng đột biến trên nút hoặc mạng). Việc tuyên bố sớm một nút đã chết là một vấn đề: nếu nút đó thực sự còn hoạt động và đang thực hiện một số hành động (ví dụ: gửi email) và một nút khác tiếp quản, thì hành động đó có thể sẽ được thực hiện hai lần. Chúng ta sẽ thảo luận vấn đề này chi tiết hơn trong “Kiến thức, sự thật và dối trá” ở trang 300 và trong Chương 9 và 11.

Khi một nút được tuyên bố là đã chết, trách nhiệm của nó cần được chuyển giao cho các nút khác, điều này sẽ gây thêm tải cho các nút khác và mạng. Nếu hệ thống đang phải vật lộn với tải cao, việc khai báo các nút chết sớm có thể khiến vấn đề trở nên tồi tệ hơn. Cụ thể, có thể xảy ra trường hợp nút thực sự không chết mà chỉ phản hồi chậm do quá tải; việc chuyển tải của nó sang các nút khác có thể gây ra lỗi xếp tầng (trong trường hợp cực đoan, tất cả các nút đều tuyên bố lẫn nhau đã chết và mọi thứ đều ngừng hoạt động).

**Unreliable Networks** **|** **281**

Hãy tưởng tượng một hệ thống hư cấu có mạng đảm bảo độ trễ tối đa cho các gói—mỗi gói hoặc được gửi trong khoảng thời gian *d* hoặc bị mất, nhưng việc gửi không bao giờ lâu hơn *d*. Hơn nữa, giả sử rằng bạn có thể đảm bảo rằng một nút không bị lỗi luôn xử lý một yêu cầu trong khoảng thời gian *r*. Trong trường hợp này, bạn có thể đảm bảo rằng mọi yêu cầu thành công đều nhận được phản hồi trong thời gian 2*d* + *r*—và nếu bạn không nhận được phản hồi trong thời gian đó, bạn biết rằng mạng hoặc nút từ xa không hoạt động. Nếu điều này đúng thì 2*d* + *r* sẽ là thời gian chờ hợp lý để sử dụng.

Thật không may, hầu hết các hệ thống mà chúng tôi làm việc đều không có những đảm bảo đó: mạng không đồng bộ có  *độ trễ không giới hạn* (nghĩa là chúng cố gắng phân phối các gói càng nhanh càng tốt, nhưng không có giới hạn trên về thời gian cần thiết để một gói đến) và hầu hết việc triển khai máy chủ không thể đảm bảo rằng chúng có thể xử lý các yêu cầu trong khoảng thời gian tối đa nào đó (xem “Đảm bảo thời gian phản hồi” trên trang 298). Để phát hiện lỗi, hệ thống chỉ nhanh thôi là chưa đủ: nếu thời gian chờ của bạn thấp, chỉ cần tăng đột biến thoáng qua về thời gian khứ hồi cũng có thể khiến hệ thống mất cân bằng.

### Tắc nghẽn mạng và xếp hàng

Khi lái xe ô tô, thời gian di chuyển trên mạng lưới đường bộ thường thay đổi nhiều nhất do tắc nghẽn giao thông. Tương tự, sự thay đổi độ trễ gói trên mạng máy tính thường là do xếp hàng \[25\]:

- Nếu một số nút khác nhau đồng thời cố gắng gửi các gói đến cùng một đích, thì bộ chuyển mạch mạng phải xếp chúng vào hàng đợi và đưa chúng vào liên kết mạng đích từng cái một (như minh họa trong Hình 8-2). Trên một liên kết mạng bận, một gói có thể phải đợi một lúc cho đến khi nó có thể nhận được một khe cắm (điều này được gọi là *tắc nghẽn mạng*).  Nếu có quá nhiều dữ liệu đến khiến hàng đợi chuyển mạch đầy, gói sẽ bị loại bỏ, do đó nó cần được gửi lại—mặc dù mạng vẫn hoạt động tốt.
- Khi một gói đến máy đích, nếu tất cả các lõi CPU hiện đang bận thì yêu cầu đến từ mạng sẽ được hệ điều hành xếp hàng đợi cho đến khi ứng dụng sẵn sàng xử lý nó. Tùy thuộc vào tải trên máy, việc này có thể mất một khoảng thời gian tùy ý.
- Trong môi trường ảo hóa, một hệ điều hành đang chạy thường bị tạm dừng trong hàng chục mili giây trong khi một máy ảo khác sử dụng lõi CPU. Trong thời gian này, VM không thể sử dụng bất kỳ dữ liệu nào từ mạng, do đó dữ liệu đến sẽ được giám sát máy ảo xếp hàng đợi (đệm) \[26\], làm tăng thêm tính biến đổi của độ trễ mạng.
- TCP thực hiện *điều khiển luồng* (còn được gọi là *tránh tắc nghẽn* hoặc *áp suất* *ngược*), trong đó một nút giới hạn tốc độ gửi của chính nó để tránh làm quá tải đường truyền liên kết mạng hoặc nút nhận \[27\]. Điều này có nghĩa là người gửi phải xếp hàng bổ sung trước khi dữ liệu được đưa vào mạng.

![Hình](/img/p305-77.jpg)

*Hình 8-2. Nếu một số máy gửi lưu lượng truy cập mạng đến cùng một đích, hàng đợi* *chuyển đổi của nó có thể đầy. Ở đây, cổng 1, 2 và 4 đều đang cố gắng gửi gói tin đến* *cổng 3.* Hơn nữa, TCP coi một gói bị mất nếu nó không được xác nhận trong một khoảng thời gian chờ (được tính từ thời gian khứ hồi được quan sát) và các gói bị mất sẽ tự động được truyền lại.  Mặc dù ứng dụng không thấy việc mất gói và truyền lại, nhưng nó thấy độ trễ dẫn đến (chờ hết thời gian chờ và sau đó đợi gói truyền lại được xác nhận).

### TCP so với UDP

Một số ứng dụng nhạy cảm với độ trễ, chẳng hạn như hội nghị truyền hình và Thoại qua IP (VoIP), sử dụng UDP thay vì TCP. Đó là sự cân bằng giữa độ tin cậy và khả năng thay đổi độ trễ: vì UDP không thực hiện kiểm soát luồng và không truyền lại các gói bị mất nên nó tránh được một số lý do gây ra độ trễ mạng thay đổi (mặc dù nó vẫn dễ bị chuyển đổi hàng đợi và lập lịch trễ).

UDP là một lựa chọn tốt trong trường hợp dữ liệu bị trì hoãn là vô giá trị. Ví dụ: trong một cuộc gọi điện thoại VoIP, có thể không có đủ thời gian để truyền lại gói bị mất trước khi dữ liệu của nó được phát qua loa.  Trong trường hợp này, việc truyền lại gói không có ý nghĩa gì—thay vào đó, ứng dụng phải lấp đầy khoảng thời gian của gói bị thiếu bằng khoảng lặng (gây ra sự gián đoạn ngắn trong âm thanh) và tiếp tục luồng. Thay vào đó, việc thử lại xảy ra ở lớp con người. (“Bạn có thể nhắc lại được không? Âm thanh bị ngắt trong giây lát.”)

Tất cả những yếu tố này góp phần vào sự thay đổi độ trễ của mạng.  Độ trễ xếp hàng có phạm vi đặc biệt rộng khi hệ thống gần đạt công suất tối đa:

**Unreliable Networks** **|** **283**

Hệ thống có nhiều dung lượng dự phòng có thể dễ dàng làm giảm bớt hàng đợi, trong khi đó ở một hệ thống được sử dụng nhiều, hàng dài có thể tăng lên rất nhanh.

Trong các đám mây công cộng và trung tâm dữ liệu nhiều người thuê, tài nguyên được chia sẻ giữa nhiều khách hàng: các liên kết và chuyển mạch mạng và thậm chí cả giao diện mạng và CPU của mỗi máy (khi chạy trên máy ảo) đều được chia sẻ. Khối lượng công việc hàng loạt như MapReduce (xem Chương 10) có thể dễ dàng làm bão hòa các liên kết mạng. Vì bạn không có quyền kiểm soát hoặc hiểu biết sâu sắc về việc sử dụng tài nguyên được chia sẻ của những khách hàng khác nên độ trễ của mạng có thể rất khác nhau nếu ai đó ở gần bạn (*người hàng xóm ồn ào*) đang sử dụng nhiều tài nguyên \[28, 29\]. Trong những môi trường như vậy, bạn chỉ có thể chọn thời gian chờ một cách thử nghiệm: đo lường sự phân bổ thời gian khứ hồi của mạng trong một khoảng thời gian dài và trên nhiều máy để xác định mức độ thay đổi dự kiến của độ trễ. Sau đó, có tính đến các đặc điểm của ứng dụng, bạn có thể xác định sự cân bằng thích hợp giữa độ trễ phát hiện lỗi và nguy cơ hết thời gian chờ sớm.

Thậm chí tốt hơn, thay vì sử dụng thời gian chờ liên tục được định cấu hình, hệ thống có thể liên tục đo thời gian phản hồi và mức độ biến thiên của chúng (*jitter*) và tự động điều chỉnh thời gian chờ theo phân bổ thời gian phản hồi được quan sát.  Điều này có thể được thực hiện bằng bộ phát hiện lỗi Phi tích lũy \[30\], được sử dụng chẳng hạn trong Akka và Cassandra \[31\]. Thời gian chờ truyền lại TCP cũng hoạt động tương tự \[27\]. **Mạng đồng bộ và không đồng bộ** Các hệ thống phân tán sẽ đơn giản hơn rất nhiều nếu chúng ta có thể dựa vào mạng để phân phối các gói với độ trễ tối đa cố định và không làm rơi gói.  Tại sao chúng ta không thể giải quyết vấn đề này ở cấp độ phần cứng và làm cho mạng trở nên đáng tin cậy để phần mềm không cần phải lo lắng về nó?

Để trả lời câu hỏi này, thật thú vị khi so sánh mạng trung tâm dữ liệu với mạng điện thoại cố định truyền thống (không di động, không VoIP), mạng này cực kỳ đáng tin cậy: khung âm thanh bị trễ và cuộc gọi bị rớt là rất hiếm. Một cuộc gọi điện thoại yêu cầu độ trễ đầu cuối thấp liên tục và đủ băng thông để truyền các mẫu âm thanh giọng nói của bạn. Sẽ thật tuyệt nếu có được độ tin cậy và khả năng dự đoán tương tự trong mạng máy tính phải không?

Khi bạn thực hiện cuộc gọi qua mạng điện thoại, nó sẽ thiết lập một  *mạch*: một lượng băng thông cố định, đảm bảo được phân bổ cho cuộc gọi, dọc theo toàn bộ tuyến đường giữa hai người gọi.  Mạch này vẫn giữ nguyên cho đến khi cuộc gọi kết thúc \[32\].  Ví dụ: mạng ISDN chạy ở tốc độ cố định 4.000 khung hình mỗi giây. Khi một cuộc gọi được thiết lập, nó được phân bổ 16 bit không gian trong mỗi khung (theo mỗi hướng). Do đó, trong suốt thời gian của cuộc gọi, mỗi bên được đảm bảo có thể gửi chính xác 16 bit dữ liệu âm thanh cứ sau 250 micro giây \[33, 34\].

Loại mạng này  *đồng bộ*: ngay cả khi dữ liệu đi qua một số bộ định tuyến, nó không bị xếp hàng vì 16 bit không gian cho cuộc gọi đã được dành sẵn trong bước nhảy tiếp theo của mạng. Và vì không có hàng đợi nên độ trễ tối đa từ đầu đến cuối của mạng được cố định. Chúng tôi gọi đây là *độ trễ có giới hạn*.

**Chúng ta có thể đơn giản dự đoán được độ trễ của mạng được không?**

Lưu ý rằng mạch trong mạng điện thoại rất khác với kết nối TCP: mạch là một lượng băng thông dành riêng cố định mà không ai khác có thể sử dụng trong khi mạch được thiết lập, trong khi các gói của kết nối TCP tùy cơ sử dụng bất kỳ băng thông mạng nào có sẵn. Bạn có thể cung cấp cho TCP một khối dữ liệu có kích thước thay đổi (ví dụ: email hoặc trang web) và nó sẽ cố gắng truyền dữ liệu đó trong thời gian ngắn nhất có thể. Khi kết nối TCP không hoạt động, nó không sử dụng bất kỳ băng thông nào.ii Nếu mạng trung tâm dữ liệu và internet là mạng chuyển mạch thì có thể thiết lập thời gian khứ hồi tối đa được đảm bảo khi thiết lập mạch. Tuy nhiên, không phải vậy: Ethernet và IP là các giao thức chuyển mạch gói, phải chịu tình trạng xếp hàng và do đó có độ trễ không giới hạn trong mạng.  Các giao thức này không có khái niệm về mạch điện.

Tại sao mạng trung tâm dữ liệu và internet sử dụng chuyển mạch gói?  Câu trả lời là chúng được tối ưu hóa cho *lưu lượng truy cập bùng nổ*. Mạch phù hợp cho cuộc gọi âm thanh hoặc video, cần truyền số lượng bit khá ổn định trên giây trong suốt thời gian của cuộc gọi. Mặt khác, việc yêu cầu một trang web, gửi email hoặc truyền tệp không có bất kỳ yêu cầu băng thông cụ thể nào—chúng tôi chỉ muốn nó hoàn thành nhanh nhất có thể.

Nếu bạn muốn truyền một tập tin qua một mạch, bạn sẽ phải đoán phân bổ băng thông.  Nếu bạn đoán quá thấp, quá trình truyền sẽ chậm một cách không cần thiết, khiến dung lượng mạng không được sử dụng. Nếu bạn đoán quá cao, mạch không thể được thiết lập (vì mạng không thể cho phép tạo mạch nếu việc phân bổ băng thông của nó không được đảm bảo).  Do đó, việc sử dụng các mạch để truyền dữ liệu liên tục sẽ gây lãng phí dung lượng mạng và khiến quá trình truyền tải bị chậm một cách không cần thiết. Ngược lại, TCP tự động điều chỉnh tốc độ truyền dữ liệu theo dung lượng mạng sẵn có. Đã có một số nỗ lực xây dựng các mạng lai hỗ trợ cả chuyển mạch kênh và chuyển mạch gói, chẳng hạn như ATM.iii InfiniBand có một số điểm tương đồng \[35\]: nó thực hiện điều khiển luồng từ đầu đến cuối ở lớp liên kết, giúp giảm nhu cầu về

ii. Except perhaps for an occasional keepalive packet, if TCP keepalive is enabled.

iii. *Asynchronous Transfer Mode* (ATM) was a competitor to Ethernet in the 1980s \[32\], but it didn’t gain much adoption outside of telephone network core switches. It has nothing to do with automatic teller machines (also known as cash machines), despite sharing an acronym. Perhaps, in some parallel universe, the internet is based on something like ATM—in that universe, internet video calls are probably a lot more relia‐ ble than they are in ours, because they don’t suffer from dropped and delayed packets.

**Unreliable Networks** **|** **285** xếp hàng trong mạng, mặc dù nó vẫn có thể bị trễ do tắc nghẽn liên kết \[36\]. Với việc sử dụng cẩn thận *chất lượng dịch vụ* (QoS, ưu tiên và lập lịch các gói) và *kiểm soát* *tiếp nhận* (người gửi giới hạn tốc độ), có thể mô phỏng chuyển mạch trên mạng gói hoặc cung cấp độ trễ giới hạn thống kê \[25, 32\].

### Độ trễ và việc sử dụng tài nguyên

Tổng quát hơn, bạn có thể coi độ trễ thay đổi là kết quả của việc phân vùng tài nguyên động.

Giả sử bạn có một sợi dây nối giữa hai tổng đài điện thoại có thể thực hiện tới 10.000 cuộc gọi đồng thời. Mỗi mạch được chuyển qua dây này sẽ chiếm một trong các khe gọi đó. Do đó, bạn có thể coi dây như một tài nguyên có thể được chia sẻ bởi tối đa 10.000 người dùng đồng thời. Tài nguyên được phân chia theo cách *tĩnh*: ngay cả khi bạn là người duy nhất gọi trên đường dây lúc này và tất cả 9.999 khe cắm khác đều không được sử dụng, mạch của bạn vẫn được phân bổ cùng một lượng băng thông cố định như khi đường dây được sử dụng hết. Ngược lại, Internet chia sẻ băng thông mạng  *một cách linh hoạt*.  Người gửi đẩy và chen lấn với nhau để nhận các gói của họ qua dây nhanh nhất có thể và các bộ chuyển mạch mạng sẽ quyết định gói nào sẽ gửi (tức là phân bổ băng thông) từ thời điểm này sang thời điểm tiếp theo. Cách tiếp cận này có nhược điểm là xếp hàng nhưng ưu điểm là nó tối đa hóa việc sử dụng dây.  Đường dây có chi phí cố định, vì vậy nếu bạn sử dụng nó tốt hơn, mỗi byte bạn gửi qua đường dây sẽ rẻ hơn.

Một tình huống tương tự cũng xảy ra với CPU: nếu bạn chia sẻ động từng lõi CPU giữa một số luồng, thì một luồng đôi khi phải chờ trong hàng đợi chạy của hệ điều hành trong khi một luồng khác đang chạy, do đó một luồng có thể bị tạm dừng trong các khoảng thời gian khác nhau.  Tuy nhiên, điều này sử dụng phần cứng tốt hơn so với việc bạn phân bổ số chu kỳ CPU tĩnh cho mỗi luồng (xem “Đảm bảo thời gian phản hồi” trên trang 298).  Việc tận dụng phần cứng tốt hơn cũng là động lực đáng kể cho việc sử dụng máy ảo.

Có thể đạt được đảm bảo về độ trễ trong một số môi trường nhất định, nếu tài nguyên được phân vùng tĩnh (ví dụ: phân bổ phần cứng chuyên dụng và băng thông độc quyền). Tuy nhiên, nó phải trả giá bằng việc giảm khả năng sử dụng - nói cách khác, nó đắt hơn. Mặt khác, nhiều bên thuê với phân vùng tài nguyên động mang lại khả năng sử dụng tốt hơn, do đó rẻ hơn, nhưng nó có nhược điểm là độ trễ thay đổi.

Độ trễ thay đổi trong mạng không phải là quy luật tự nhiên mà chỉ đơn giản là kết quả của sự đánh đổi giữa chi phí/lợi ích.

Tuy nhiên, chất lượng dịch vụ như vậy hiện không được kích hoạt trong các trung tâm dữ liệu nhiều người thuê và đám mây công cộng hoặc khi giao tiếp qua internet.iv Công nghệ được triển khai hiện tại không cho phép chúng tôi đưa ra bất kỳ đảm bảo nào về độ trễ hoặc độ tin cậy của mạng: chúng tôi phải giả định rằng tình trạng tắc nghẽn mạng, xếp hàng và độ trễ không giới hạn sẽ xảy ra. Do đó, không có giá trị “chính xác” cho thời gian chờ—chúng cần được xác định bằng thực nghiệm.

## Unreliable Clocks

Đồng hồ và thời gian rất quan trọng.  Các ứng dụng phụ thuộc vào đồng hồ theo nhiều cách khác nhau để trả lời các câu hỏi như sau:

1. Yêu cầu này đã hết thời gian chưa?
2. Thời gian phản hồi ở phân vị thứ 99 của dịch vụ này là bao nhiêu?
3. Dịch vụ này xử lý trung bình bao nhiêu truy vấn mỗi giây trong năm phút qua?
4. Người dùng đã dành bao lâu trên trang web của chúng tôi?
5. Bài viết này được xuất bản khi nào?
6. Email nhắc nhở nên được gửi vào ngày giờ nào?
7. Khi nào mục nhập bộ đệm này hết hạn?
8. Dấu thời gian trên thông báo lỗi này trong tệp nhật ký là gì?

Ví dụ 1–4 đo lường *thời lượng* (ví dụ: khoảng thời gian giữa yêu cầu được gửi và phản hồi được nhận), trong khi ví dụ 5–8 mô tả *các điểm thời gian* (các sự kiện xảy ra vào một ngày cụ thể, tại một thời điểm cụ thể).

Trong một hệ thống phân tán, thời gian là một vấn đề khó khăn vì việc truyền thông không phải là tức thời: cần có thời gian để một tin nhắn truyền qua mạng từ máy này sang máy khác.  Thời gian nhận tin nhắn luôn muộn hơn thời điểm tin nhắn được gửi đi, nhưng do độ trễ trên mạng có thể thay đổi nên chúng tôi không biết muộn hơn bao nhiêu.  Thực tế này đôi khi gây khó khăn cho việc xác định thứ tự xảy ra khi có nhiều máy tham gia.

Hơn nữa, mỗi máy trên mạng đều có đồng hồ riêng, đó là một thiết bị phần cứng thực tế: thường là bộ dao động tinh thể thạch anh. Các thiết bị này không hoàn toàn chính xác nên mỗi máy có khái niệm riêng về thời gian, có thể nhanh hơn một chút hoặc nhanh hơn một chút.

iv. Peering agreements between internet service providers and the establishment of routes through the Bor‐ der Gateway Protocol (BGP), bear closer resemblance to circuit switching than IP itself. At this level, it is pos‐ sible to buy dedicated bandwidth. However, internet routing operates at the level of networks, not individual connections between hosts, and at a much longer timescale.

chậm hơn so với các máy khác. Có thể đồng bộ hóa đồng hồ ở một mức độ nào đó: cơ chế được sử dụng phổ biến nhất là Network Time Protocol (NTP), cho phép đồng hồ máy tính được điều chỉnh theo thời gian được báo cáo bởi một nhóm máy chủ \[37\].  Các máy chủ lần lượt lấy thời gian từ nguồn thời gian chính xác hơn, chẳng hạn như máy thu GPS.

**Đồng hồ đơn điệu so với đồng hồ thời gian trong ngày** Máy tính hiện đại có ít nhất hai loại đồng hồ khác nhau: *đồng hồ thời gian trong ngày* và *đồng hồ đơn điệu*.  Mặc dù cả hai đều đo thời gian, nhưng điều quan trọng là phải phân biệt được cả hai vì chúng phục vụ các mục đích khác nhau.

### Time-of-day clocks

Đồng hồ thời gian trong ngày thực hiện những gì bạn mong đợi về mặt trực quan ở đồng hồ: nó trả về ngày và giờ hiện tại theo một số lịch (còn được gọi là *giờ đồng hồ* *treo tường*). Ví dụ: `clock_gettime(CLOCK_REALTIME)` trên Linuxv và `System.currentTimeMillis()` trong Java trả về số giây (hoặc mili giây) kể từ  *kỷ*: nửa đêm UTC ngày 1 tháng 1 năm 1970, theo lịch Gregory, không tính giây nhuận. Một số hệ thống sử dụng các ngày khác làm điểm tham chiếu.

Đồng hồ thời gian trong ngày thường được đồng bộ hóa với NTP, có nghĩa là dấu thời gian từ một máy (lý tưởng nhất) có nghĩa giống như dấu thời gian trên máy khác. Tuy nhiên, đồng hồ thời gian trong ngày cũng có nhiều điểm kỳ lạ khác nhau, như được mô tả trong phần tiếp theo. Đặc biệt, nếu đồng hồ cục bộ vượt xa máy chủ NTP, nó có thể bị buộc phải đặt lại và có vẻ như quay lại thời điểm trước đó. Những bước nhảy này, cũng như việc chúng thường bỏ qua những giây nhuận, khiến cho đồng hồ thời gian trong ngày không phù hợp để đo thời gian đã trôi qua \[38\].

Đồng hồ thời gian trong ngày trong lịch sử cũng có độ phân giải khá thô, ví dụ: tiến lên theo các bước 10 mili giây trên các hệ thống Windows cũ hơn \[39\].  Trên các hệ thống gần đây, vấn đề này ít xảy ra hơn.

**Đồng hồ đơn điệu** Đồng hồ đơn điệu phù hợp để đo khoảng thời gian (khoảng thời gian), chẳng hạn như thời gian chờ hoặc thời gian phản hồi của dịch vụ: `clock_gettime(CLOCK_MONOTONIC)` trên Linux và `System.nanoTime()` trong Java là đồng hồ đơn điệu chẳng hạn. Cái tên này xuất phát từ thực tế là chúng được đảm bảo luôn di chuyển về phía trước (trong khi đồng hồ thời gian trong ngày có thể quay ngược thời gian).

v. Although the clock is called *real-time*, it has nothing to do with real-time operating systems, as discussed in “Response time guarantees” on page 298.

Bạn có thể kiểm tra giá trị của đồng hồ đơn điệu tại một thời điểm, làm điều gì đó và sau đó kiểm tra lại đồng hồ sau đó. *sự khác biệt* giữa hai giá trị cho bạn biết khoảng thời gian đã trôi qua giữa hai lần kiểm tra.  Tuy nhiên, giá trị  *tuyệt đối* của đồng hồ là vô nghĩa: nó có thể là số nano giây kể từ khi máy tính khởi động hoặc thứ gì đó tùy ý tương tự.  Đặc biệt, sẽ không có ý nghĩa gì khi so sánh các giá trị đồng hồ đơn điệu từ hai máy tính khác nhau, vì chúng không có ý nghĩa giống nhau.

Trên máy chủ có nhiều ổ cắm CPU, có thể có bộ hẹn giờ riêng cho mỗi CPU và không nhất thiết phải đồng bộ hóa với các CPU khác. Hệ điều hành bù đắp cho bất kỳ sự khác biệt nào và cố gắng trình bày một cái nhìn đơn điệu về đồng hồ cho các luồng ứng dụng, ngay cả khi chúng được lên lịch trên các CPU khác nhau. Tuy nhiên, sẽ là khôn ngoan nếu coi sự đảm bảo về tính đơn điệu này bằng một nhúm muối \[40\].

NTP có thể điều chỉnh tần số mà đồng hồ đơn điệu di chuyển về phía trước (điều này được gọi là  *xoay* đồng hồ) nếu nó phát hiện thạch anh cục bộ của máy tính đang di chuyển nhanh hơn hoặc chậm hơn máy chủ NTP. Theo mặc định, NTP cho phép tăng tốc hoặc giảm tốc độ xung nhịp lên tới 0,05%, nhưng NTP không thể khiến đồng hồ đơn điệu nhảy tiến hoặc lùi.  Độ phân giải của đồng hồ đơn điệu thường khá tốt: trên hầu hết các hệ thống, chúng có thể đo các khoảng thời gian tính bằng micro giây hoặc ít hơn. Trong một hệ thống phân tán, việc sử dụng đồng hồ đơn điệu để đo thời gian đã trôi qua (ví dụ: hết thời gian chờ) thường là phù hợp vì nó không giả định bất kỳ sự đồng bộ hóa nào giữa đồng hồ của các nút khác nhau và không nhạy cảm với những sai số nhỏ của phép đo.

### Đồng bộ hóa và độ chính xác của đồng hồ

Đồng hồ đơn điệu không cần đồng bộ hóa, nhưng đồng hồ thời gian trong ngày cần được đặt theo máy chủ NTP hoặc nguồn thời gian bên ngoài khác để có ích. Thật không may, các phương pháp của chúng tôi để giúp đồng hồ hiển thị thời gian chính xác gần như không đáng tin cậy hoặc chính xác như bạn mong đợi—đồng hồ phần cứng và NTP có thể là những con quái vật hay thay đổi. Chỉ đưa ra một vài ví dụ:

- Đồng hồ thạch anh trong máy tính không chính xác lắm: nó  *trôi* (chạy nhanh hơn hoặc chậm hơn mức cần thiết).  Độ lệch đồng hồ thay đổi tùy theo nhiệt độ của máy.  Google giả định độ lệch đồng hồ là 200 ppm (phần triệu) cho các máy chủ của mình \[41\], tương đương với độ lệch 6 ms đối với đồng hồ được đồng bộ hóa lại với máy chủ cứ sau 30 giây hoặc độ lệch 17 giây đối với đồng hồ được đồng bộ hóa lại một lần mỗi ngày. Độ lệch này giới hạn độ chính xác tốt nhất có thể mà bạn có thể đạt được, ngay cả khi mọi thứ đều hoạt động chính xác.
- Nếu đồng hồ của máy tính khác quá nhiều so với máy chủ NTP, nó có thể từ chối đồng bộ hóa hoặc đồng hồ cục bộ sẽ buộc phải đặt lại \[37\]. Bất kỳ ứng dụng nào quan sát thời gian trước và sau quá trình đặt lại này đều có thể thấy thời gian quay ngược lại hoặc đột ngột nhảy về phía trước.
- Nếu một nút vô tình bị tắt tường lửa khỏi máy chủ NTP, việc định cấu hình sai có thể không được chú ý trong một thời gian. Bằng chứng giai thoại cho thấy điều này xảy ra trong thực tế.
- Đồng bộ hóa NTP chỉ có thể tốt bằng độ trễ mạng, do đó, có giới hạn về độ chính xác của nó khi bạn sử dụng mạng bị tắc nghẽn với độ trễ gói thay đổi. Một thử nghiệm cho thấy rằng có thể đạt được sai số tối thiểu là 35 ms khi đồng bộ hóa qua internet \[42\], mặc dù độ trễ mạng thỉnh thoảng tăng đột biến dẫn đến sai số khoảng một giây.  Tùy thuộc vào cấu hình, độ trễ mạng lớn có thể khiến máy khách NTP ngừng hoạt động hoàn toàn.
- Một số máy chủ NTP bị lỗi hoặc cấu hình sai, báo thời gian tắt theo giờ \[43, 44\]. Máy khách NTP khá mạnh mẽ vì chúng truy vấn một số máy chủ và bỏ qua các giá trị ngoại lệ. Tuy nhiên, sẽ hơi đáng lo ngại khi đặt cược vào tính chính xác của hệ thống của bạn vào thời điểm bạn được một người lạ thông báo trên internet.
- Giây nhuận dẫn đến một phút dài 59 giây hoặc 61 giây, điều này làm rối tung các giả định về thời gian trong các hệ thống không được thiết kế dành cho giây nhuận \[45\].  Thực tế là những giây nhuận đã làm hỏng nhiều hệ thống lớn \[38, 46\] cho thấy những giả định sai lầm về đồng hồ có thể dễ dàng xâm nhập vào một hệ thống như thế nào. Cách tốt nhất để xử lý giây nhuận có thể là làm cho máy chủ NTP “nói dối”, bằng cách thực hiện điều chỉnh giây nhuận dần dần trong suốt một ngày (điều này được gọi là *bôi nhọ*) \[47, 48\], mặc dù hành vi thực tế của máy chủ NTP khác nhau trong thực tế \[49\].
- Trong các máy ảo, đồng hồ phần cứng được ảo hóa, điều này đặt ra thêm thách thức cho các ứng dụng cần chấm công chính xác \[50\].  Khi lõi CPU được chia sẻ giữa các máy ảo, mỗi VM sẽ bị tạm dừng trong hàng chục mili giây trong khi một VM khác đang chạy. Từ quan điểm của ứng dụng, việc tạm dừng này biểu hiện khi đồng hồ đột ngột nhảy về phía trước \[26\].
- Nếu bạn chạy phần mềm trên các thiết bị mà bạn không hoàn toàn kiểm soát (ví dụ: thiết bị di động hoặc thiết bị nhúng), có thể bạn không thể tin cậy được vào đồng hồ phần cứng của thiết bị. Một số người dùng cố tình đặt đồng hồ phần cứng của họ sai ngày giờ, chẳng hạn như để tránh giới hạn thời gian trong trò chơi.  Kết quả là, đồng hồ có thể được đặt ở thời điểm khác nhau trong quá khứ hoặc tương lai. Có thể đạt được độ chính xác đồng hồ rất tốt nếu bạn quan tâm đến nó đủ để đầu tư nguồn lực đáng kể. Ví dụ: dự thảo MiFID II quy định của Châu Âu dành cho các tổ chức tài chính yêu cầu tất cả các quỹ giao dịch tần số cao phải đồng bộ hóa đồng hồ của họ trong vòng 100 micro giây tính từ UTC, để giúp gỡ lỗi các bất thường của thị trường như “sự cố chớp nhoáng” và giúp phát hiện hành vi thao túng thị trường \[51\].

Độ chính xác như vậy có thể đạt được bằng cách sử dụng bộ thu GPS, Giao thức thời gian chính xác (PTP) \[52\] cũng như triển khai và giám sát cẩn thận. Tuy nhiên, việc này đòi hỏi nỗ lực và kiến thức chuyên môn đáng kể cũng như có rất nhiều cách để đồng bộ hóa đồng hồ.

sai. Nếu trình nền NTP của bạn bị định cấu hình sai hoặc tường lửa đang chặn lưu lượng NTP, lỗi đồng hồ do lệch có thể nhanh chóng trở nên lớn.

### Dựa vào đồng hồ được đồng bộ hóa

Vấn đề với đồng hồ là mặc dù chúng có vẻ đơn giản và dễ sử dụng nhưng chúng lại có một số cạm bẫy đáng ngạc nhiên: một ngày có thể không có chính xác 86.400 giây, đồng hồ thời gian trong ngày có thể quay ngược thời gian và thời gian trên một nút có thể khá khác so với thời gian trên một nút khác.

Ở phần trước của chương này, chúng ta đã thảo luận về việc mạng loại bỏ và trì hoãn các gói tin một cách tùy ý.  Mặc dù hầu hết các mạng đều hoạt động tốt nhưng phần mềm phải được thiết kế dựa trên giả định rằng mạng thỉnh thoảng sẽ bị lỗi và phần mềm phải xử lý các lỗi đó một cách khéo léo. Điều tương tự cũng đúng với đồng hồ: mặc dù chúng hoạt động khá tốt trong hầu hết thời gian, nhưng phần mềm mạnh mẽ cần được chuẩn bị để xử lý đồng hồ không chính xác.

Một phần của vấn đề là đồng hồ sai rất dễ không được chú ý. Nếu CPU của máy bị lỗi hoặc mạng của nó bị cấu hình sai, rất có thể nó sẽ không hoạt động nên sẽ nhanh chóng được phát hiện và sửa chữa. Mặt khác, nếu đồng hồ thạch anh của nó bị lỗi hoặc máy khách NTP của nó bị định cấu hình sai, hầu hết mọi thứ dường như sẽ hoạt động tốt, mặc dù đồng hồ của nó ngày càng trôi xa khỏi thực tế. Nếu một số phần mềm dựa vào đồng hồ được đồng bộ hóa chính xác, kết quả có nhiều khả năng là mất dữ liệu một cách im lặng và tinh tế hơn là xảy ra sự cố nghiêm trọng \[53, 54\].

Vì vậy, nếu bạn sử dụng phần mềm yêu cầu đồng hồ được đồng bộ hóa, điều cần thiết là bạn cũng phải theo dõi cẩn thận độ lệch đồng hồ giữa tất cả các máy.  Bất kỳ nút nào có đồng hồ trôi quá xa so với các nút khác sẽ bị tuyên bố là đã chết và bị loại khỏi cụm.  Việc giám sát như vậy đảm bảo rằng bạn nhận thấy đồng hồ bị hỏng trước khi chúng có thể gây ra thiệt hại quá lớn.

**Dấu thời gian cho các sự kiện đặt hàng** Hãy xem xét một tình huống cụ thể trong đó việc dựa vào đồng hồ là hấp dẫn nhưng nguy hiểm: sắp xếp các sự kiện trên nhiều nút. Ví dụ: nếu hai khách hàng ghi vào cơ sở dữ liệu phân tán, ai đến đó trước? Bài viết nào gần đây hơn?

Hình 8-3 minh họa việc sử dụng nguy hiểm đồng hồ thời gian trong ngày trong cơ sở dữ liệu với sự sao chép nhiều chỉ huy (ví dụ tương tự như Hình 5-9). Khách hàng A ghi *x*= 1 trên nút 1;  việc ghi được sao chép sang nút 3;  khách hàng B tăng  *x* trên nút 3 (hiện tại chúng tôi có *x* = 2); và cuối cùng, cả hai lần ghi đều được sao chép sang nút 2.

![Hình](/img/p314-78.jpg)

*Hình 8-3. Việc ghi của khách hàng B về nguyên nhân muộn hơn so với việc ghi* *của khách hàng A, nhưng việc ghi của B có dấu thời gian sớm hơn.*

Trong Hình 8-3, khi một lệnh ghi được sao chép sang các nút khác, nó được gắn thẻ dấu thời gian theo đồng hồ thời gian trong ngày trên nút nơi bắt đầu ghi. Đồng bộ hóa đồng hồ rất tốt trong ví dụ này: độ lệch giữa nút 1 và nút 3 nhỏ hơn 3 ms, có thể tốt hơn mức bạn có thể mong đợi trong thực tế.

Tuy nhiên, dấu thời gian trong Hình 8-3 không sắp xếp thứ tự các sự kiện một cách chính xác: lần ghi *x* = 1 có dấu thời gian là 42,004 giây, nhưng lần ghi  *x* = 2 có dấu thời gian là 42,003 giây, mặc dù  *x* = 2 xảy ra rõ ràng sau đó.  Khi nút 2 nhận được hai sự kiện này, nó sẽ kết luận sai rằng  *x* = 1 là giá trị gần đây hơn và bỏ ghi *x* = 2. Trên thực tế, hoạt động gia tăng của máy khách B sẽ bị mất.

Chiến lược giải quyết xung đột này được gọi là *chiến thắng lần ghi cuối cùng* (LWW) và được sử dụng rộng rãi trong cả cơ sở dữ liệu sao chép nhiều đường dẫn và không có đường dẫn như Cassandra \[53\] và Riak \[54\] (xem “Chiến thắng lần ghi cuối cùng (loại bỏ việc ghi đồng thời)” trên trang 186).  Một số triển khai tạo dấu thời gian trên máy khách chứ không phải trên máy chủ, nhưng điều này không thay đổi các vấn đề cơ bản với LWW:

- Việc ghi cơ sở dữ liệu có thể biến mất một cách bí ẩn: một nút có đồng hồ trễ không thể ghi đè lên các giá trị được ghi trước đó bởi một nút có đồng hồ nhanh cho đến khi đồng hồ lệch giữa các nút đã trôi qua \[54, 55\].  Tình huống này có thể khiến lượng dữ liệu tùy ý bị loại bỏ một cách âm thầm mà không có bất kỳ lỗi nào được báo cáo cho ứng dụng.
- LWW không thể phân biệt giữa các lần ghi xảy ra tuần tự với tốc độ nhanh chóng (trong Hình 8-3, sự gia tăng của khách hàng B chắc chắn xảy ra  *sau* lần ghi của khách hàng A) và các lần ghi thực sự đồng thời (cả người viết đều không biết về người kia).  Các cơ chế theo dõi quan hệ nhân quả bổ sung, chẳng hạn như vectơ phiên bản, được cần thiết để ngăn ngừa vi phạm quan hệ nhân quả (xem “Phát hiện các thao tác ghi đồng thời” trên trang 184).
- Hai nút có thể tạo ghi độc lập với cùng một dấu thời gian, đặc biệt khi đồng hồ chỉ có độ phân giải mili giây. Cần có một giá trị ràng buộc bổ sung (có thể đơn giản là một số ngẫu nhiên lớn) để giải quyết những xung đột như vậy, nhưng cách tiếp cận này cũng có thể dẫn đến vi phạm quan hệ nhân quả \[53\].

Do đó, mặc dù việc giải quyết xung đột bằng cách giữ giá trị “gần đây” nhất và loại bỏ những giá trị khác là rất hấp dẫn, nhưng điều quan trọng cần lưu ý là định nghĩa “gần đây” phụ thuộc vào đồng hồ thời gian trong ngày ở địa phương, điều này có thể không chính xác. Ngay cả với đồng hồ được đồng bộ hóa NTP chặt chẽ, bạn có thể gửi gói ở dấu thời gian 100 mili giây (theo đồng hồ của người gửi) và gói đến ở dấu thời gian 99 mili giây (theo đồng hồ của người nhận)—vì vậy có vẻ như gói đã đến trước khi nó được gửi, điều này là không thể.

Đồng bộ hóa NTP có thể được thực hiện đủ chính xác để không thể xảy ra việc sắp xếp sai như vậy không? Có lẽ là không, vì bản thân độ chính xác đồng bộ hóa của NTP bị giới hạn bởi thời gian khứ hồi của mạng, bên cạnh các nguồn lỗi khác như trôi thạch anh. Để đặt hàng chính xác, bạn sẽ cần nguồn đồng hồ chính xác hơn đáng kể so với thứ bạn đang đo (cụ thể là độ trễ mạng).

Cái gọi là  *đồng hồ logic* \[56, 57\], dựa trên bộ đếm tăng dần thay vì tinh thể thạch anh dao động, là một giải pháp thay thế an toàn hơn cho việc sắp xếp các sự kiện (xem “Phát hiện các thao tác ghi đồng thời” trên trang 184). Đồng hồ logic không đo thời gian trong ngày hoặc số giây đã trôi qua, chỉ đo thứ tự tương đối của các sự kiện (sự kiện này xảy ra trước hay sau sự kiện khác). Ngược lại, đồng hồ thời gian trong ngày và đồng hồ đơn điệu, dùng để đo thời gian thực tế đã trôi qua, còn được gọi là  *đồng* *hồ vật lý*. Chúng ta sẽ xem xét việc đặt hàng thêm một chút trong “Đảm bảo đặt hàng” trên trang 339. **Số chỉ đồng hồ có khoảng tin cậy** Bạn có thể đọc đồng hồ thời gian trong ngày của máy với độ phân giải micro giây hoặc thậm chí nano giây.  Nhưng ngay cả khi bạn có thể có được phép đo chi tiết như vậy, điều đó không có nghĩa là giá trị đó thực sự chính xác với độ chính xác như vậy. Trên thực tế, rất có thể là không—như đã đề cập trước đó, độ lệch trong đồng hồ thạch anh không chính xác có thể dễ dàng kéo dài vài mili giây, ngay cả khi bạn đồng bộ hóa với máy chủ NTP trên mạng cục bộ mỗi phút. Với máy chủ NTP trên internet công cộng, độ chính xác tốt nhất có thể là hàng chục mili giây và lỗi có thể dễ dàng tăng vọt lên hơn 100 mili giây khi có tắc nghẽn mạng \[57\].

Do đó, sẽ không có ý nghĩa gì khi coi số đọc trên đồng hồ là một thời điểm—nó giống một khoảng thời gian hơn, trong một khoảng tin cậy: ví dụ: một hệ thống có thể tin cậy 95% rằng thời gian hiện tại là từ 10,3 đến 10,5 giây sau một phút, nhưng nó không biết chính xác hơn thế \[58\]. Nếu chúng ta chỉ biết thời gian +/– 100 ms thì các chữ số micro giây trong dấu thời gian về cơ bản là vô nghĩa.

Giới hạn không chắc chắn có thể được tính toán dựa trên nguồn thời gian của bạn.  Nếu bạn có bộ thu GPS hoặc đồng hồ nguyên tử (Caesium) được gắn trực tiếp vào máy tính của mình thì phạm vi lỗi dự kiến sẽ được nhà sản xuất báo cáo. Nếu bạn đang lấy thời gian từ máy chủ, độ không chắc chắn sẽ dựa trên độ trôi thạch anh dự kiến kể từ lần đồng bộ hóa cuối cùng của bạn với máy chủ, cộng với độ không chắc chắn của máy chủ NTP, cộng với thời gian truyền khứ hồi của mạng tới máy chủ (đến giá trị gần đúng đầu tiên và giả sử bạn tin cậy máy chủ). Thật không may, hầu hết các hệ thống không bộc lộ sự không chắc chắn này: ví dụ: khi bạn gọi `clock_gettime()`, giá trị trả về không cho bạn biết lỗi dự kiến của dấu thời gian, do đó bạn không biết khoảng tin cậy của nó là 5 mili giây hay 5 năm.

Một ngoại lệ thú vị là API *TrueTime* của Google trong Spanner \[41\], báo cáo rõ ràng khoảng tin cậy trên đồng hồ địa phương.  Khi bạn hỏi về thời gian hiện tại, bạn nhận được hai giá trị: `[``earliest``,``latest``]`, đó là  *dấu thời gian sớm nhất có thể* và dấu thời gian  *muộn nhất có thể*.  Dựa trên các tính toán về độ không đảm bảo của nó, đồng hồ biết rằng thời gian thực tế hiện tại nằm ở đâu đó trong khoảng thời gian đó. Độ rộng của khoảng phụ thuộc, trong số những thứ khác, vào khoảng thời gian kể từ khi đồng hồ thạch anh cục bộ được đồng bộ hóa lần cuối với nguồn đồng hồ chính xác hơn.

**Đồng hồ được đồng bộ hóa cho ảnh chụp nhanh toàn cầu** Trong “Cách ly ảnh chụp nhanh và Đọc lặp lại” ở trang 237, chúng ta đã thảo luận về *cách ly ảnh chụp nhanh*, đây là một tính năng rất hữu ích trong cơ sở dữ liệu cần hỗ trợ cả các giao dịch đọc-ghi nhỏ, nhanh và các giao dịch chỉ đọc lớn, kéo dài (ví dụ: để sao lưu hoặc phân tích). Nó cho phép các giao dịch chỉ đọc xem cơ sở dữ liệu ở trạng thái nhất quán tại một thời điểm cụ thể mà không khóa và can thiệp vào các giao dịch đọc-ghi.

Việc triển khai cách ly ảnh chụp nhanh phổ biến nhất yêu cầu ID giao dịch tăng dần đều. Nếu một lần ghi xảy ra muộn hơn ảnh chụp nhanh (tức là lần ghi có ID giao dịch lớn hơn ảnh chụp nhanh), thì lần ghi đó sẽ không hiển thị đối với giao dịch chụp nhanh. Trên cơ sở dữ liệu một nút, một bộ đếm đơn giản là đủ để tạo ID giao dịch.

Tuy nhiên, khi cơ sở dữ liệu được phân phối trên nhiều máy, có thể ở nhiều trung tâm dữ liệu, ID giao dịch tăng dần đều trên toàn cầu (trên tất cả các phân vùng) sẽ khó tạo ra vì nó đòi hỏi sự phối hợp.  ID giao dịch phải phản ánh quan hệ nhân quả: nếu giao dịch B đọc giá trị được ghi bởi giao dịch A thì B phải có ID giao dịch cao hơn A—nếu không, ảnh chụp nhanh sẽ không hãy nhất quán. Với nhiều giao dịch nhỏ, nhanh chóng, việc tạo ID giao dịch trong hệ thống phân tán trở thành một nút thắt không thể giải quyết được.vi Chúng tôi có thể sử dụng dấu thời gian từ đồng hồ thời gian trong ngày được đồng bộ hóa làm ID giao dịch không? Nếu chúng ta có thể đồng bộ hóa đủ tốt thì chúng sẽ có những đặc tính phù hợp: các giao dịch sau này có dấu thời gian cao hơn. Tất nhiên, vấn đề là sự không chắc chắn về độ chính xác của đồng hồ.

Spanner thực hiện cách ly ảnh chụp nhanh trên các trung tâm dữ liệu theo cách này \[59, 60\]. Nó sử dụng khoảng tin cậy của đồng hồ do API TrueTime báo cáo và dựa trên quan sát sau: nếu bạn có hai khoảng tin cậy, mỗi khoảng tin cậy bao gồm dấu thời gian sớm nhất và mới nhất có thể (*A* = \[*Aearliest*,  *Alatest*\] và  *B* = \[*Bearliest*,  *Blatest*\]) và hai khoảng đó không trùng nhau (tức là  *Aearliest* &lt;  *Alatest* &lt;  *Bearliest* &lt; *Blatest*), thì B chắc chắn đã xảy ra sau A—không thể nghi ngờ gì nữa. Chỉ khi các khoảng trùng nhau thì chúng ta mới chắc chắn A và B xảy ra theo thứ tự nào.

Để đảm bảo rằng dấu thời gian giao dịch phản ánh quan hệ nhân quả, Spanner cố tình đợi độ dài của khoảng tin cậy trước khi thực hiện giao dịch đọc-ghi. Bằng cách đó, nó đảm bảo rằng bất kỳ giao dịch nào có thể đọc dữ liệu đều được thực hiện ở thời điểm đủ muộn hơn để khoảng tin cậy của chúng không trùng nhau. Để giữ thời gian chờ càng ngắn càng tốt, Spanner cần giữ độ bất định của đồng hồ càng nhỏ càng tốt;  vì mục đích này, Google triển khai bộ thu GPS hoặc đồng hồ nguyên tử trong mỗi trung tâm dữ liệu, cho phép đồng bộ hóa đồng hồ trong khoảng 7 mili giây \[41\].

Sử dụng đồng bộ hóa đồng hồ cho ngữ nghĩa giao dịch phân tán là một lĩnh vực nghiên cứu tích cực \[57, 61, 62\]. Những ý tưởng này rất thú vị nhưng chúng vẫn chưa được triển khai trong cơ sở dữ liệu chính thống bên ngoài Google.

**Tạm dừng quá trình** Hãy xem xét một ví dụ khác về việc sử dụng đồng hồ nguy hiểm trong hệ thống phân tán.  Giả sử bạn có cơ sở dữ liệu với một chỉ huy duy nhất cho mỗi phân vùng. Chỉ có người đứng đầu mới được phép chấp nhận viết. Làm thế nào để một nút biết rằng nó vẫn là nút dẫn đầu (rằng nó chưa bị các nút khác tuyên bố là đã chết) và nó có thể chấp nhận thao tác ghi một cách an toàn? Một tùy chọn là người lãnh đạo có được *hợp đồng thuê* từ các nút khác, tương tự như khóa có thời gian chờ \[63\]. Tại một thời điểm, chỉ một nút có thể giữ hợp đồng thuê—do đó, khi một nút có được hợp đồng thuê, nó biết rằng nó là nút dẫn đầu trong một khoảng thời gian, cho đến khi hợp đồng thuê hết hạn.  Để duy trì vị trí dẫn đầu, nút phải gia hạn định kỳ

vi. There are distributed sequence number generators, such as Twitter’s Snowflake, that generate *approxi‐* *mately* monotonically increasing unique IDs in a scalable way (e.g., by allocating blocks of the ID space to different nodes). However, they typically cannot guarantee an ordering that is consistent with causality, because the timescale at which blocks of IDs are assigned is longer than the timescale of database reads and writes. See also “Ordering Guarantees” on page 339.

hợp đồng thuê trước khi hết hạn.  Nếu nút bị lỗi, nó sẽ ngừng gia hạn hợp đồng thuê, do đó nút khác có thể tiếp quản khi nó hết hạn.

Bạn có thể tưởng tượng vòng lặp xử lý yêu cầu trông giống như thế này:

```
while (true) {
    request = getIncomingRequest();
```

```
    // Ensure that the lease always has at least 10 seconds remaining
    if (lease.expiryTimeMillis - System.currentTimeMillis() < 10000) {
        lease = lease.renew();
    }
```

```
    if (lease.isValid()) {
        process(request);
    }
}
```

Có gì sai với mã này? Thứ nhất, nó dựa vào đồng hồ được đồng bộ hóa: thời gian hết hạn trong hợp đồng thuê được đặt bởi một máy khác (chẳng hạn như thời gian hết hạn có thể được tính bằng thời gian hiện tại cộng với 30 giây) và nó được so sánh với đồng hồ hệ thống cục bộ. Nếu đồng hồ không đồng bộ quá vài giây, mã này sẽ bắt đầu thực hiện những điều kỳ lạ.

Thứ hai, ngay cả khi chúng ta thay đổi giao thức để chỉ sử dụng đồng hồ đơn điệu cục bộ, vẫn có một vấn đề khác: mã giả định rằng có rất ít thời gian trôi qua giữa thời điểm nó kiểm tra thời gian (`System.currentTimeMillis()`) và thời điểm yêu cầu được xử lý (`process(request)`).  Thông thường mã này chạy rất nhanh, do đó, bộ đệm 10 giây là quá đủ để đảm bảo rằng hợp đồng thuê không hết hạn khi đang xử lý yêu cầu.

Tuy nhiên, điều gì sẽ xảy ra nếu có sự tạm dừng bất ngờ trong quá trình thực hiện chương trình? Ví dụ: hãy tưởng tượng luồng dừng trong 15 giây xung quanh dòng `lease.isValid()` trước khi tiếp tục. Trong trường hợp đó, có khả năng hợp đồng thuê sẽ hết hạn vào thời điểm yêu cầu được xử lý và một nút khác đã đảm nhận vai trò lãnh đạo. Tuy nhiên, không có gì cho thấy luồng này đã bị tạm dừng quá lâu, vì vậy mã này sẽ không thông báo rằng hợp đồng thuê đã hết hạn cho đến lần lặp tiếp theo của vòng lặp—khi đó nó có thể đã thực hiện điều gì đó không an toàn bằng cách xử lý yêu cầu. Có điên rồ không khi cho rằng một chủ đề có thể bị tạm dừng quá lâu?  Thật không may là không. Có nhiều lý do khác nhau khiến điều này có thể xảy ra:

- Nhiều thời gian chạy ngôn ngữ lập trình (chẳng hạn như Máy ảo Java) có  *trình* *thu thập rác* (GC) đôi khi cần dừng tất cả các luồng đang chạy. Những *những lần* *tạm dừng GC “dừng lại thế giới”* này đôi khi được biết là kéo dài trong vài phút \[64\]!  Ngay cả những cái được gọi là trình thu gom rác “đồng thời” như CMS của HotSpot JVM cũng không thể chạy hoàn toàn song song với mã ứng dụng—thậm chí đôi khi chúng cần phải dừng thế giới \[65\]. Mặc dù việc tạm dừng thường có thể giảm bằng cách thay đổi mô hình phân bổ hoặc điều chỉnh cài đặt GC \[66\], chúng ta phải giả định điều tồi tệ nhất nếu muốn đưa ra những đảm bảo chắc chắn.
- Trong môi trường ảo hóa, một máy ảo có thể bị  *tạm dừng* (tạm dừng việc thực thi tất cả các tiến trình và lưu nội dung của bộ nhớ vào đĩa) và *tiếp tục lại* (khôi phục nội dung của bộ nhớ và tiếp tục thực thi).  Việc tạm dừng này có thể xảy ra bất kỳ lúc nào trong quá trình thực thi quy trình và có thể kéo dài trong một khoảng thời gian tùy ý.  Tính năng này đôi khi được sử dụng để  *di chuyển trực* *tiếp* các máy ảo từ máy chủ này sang máy chủ khác mà không cần khởi động lại, trong trường hợp đó, độ dài tạm dừng phụ thuộc vào tốc độ ghi vào bộ nhớ của các tiến trình \[67\].
- Trên các thiết bị của người dùng cuối như máy tính xách tay, quá trình thực thi cũng có thể bị tạm dừng và tiếp tục lại một cách tùy ý, ví dụ: khi người dùng đóng nắp máy tính xách tay của họ.
- Khi bối cảnh hệ điều hành chuyển sang một luồng khác hoặc khi trình ảo hóa chuyển sang một máy ảo khác (khi chạy trong máy ảo), luồng hiện đang chạy có thể bị tạm dừng tại bất kỳ điểm tùy ý nào trong mã.  Trong trường hợp máy ảo, thời gian CPU dành cho các máy ảo khác được gọi là *thời gian ăn cắp*. Nếu máy đang tải nặng—tức là nếu có một hàng dài các luồng đang chờ chạy—có thể mất một chút thời gian trước khi luồng bị tạm dừng chạy lại.
- Nếu ứng dụng thực hiện truy cập đĩa đồng bộ, một luồng có thể bị tạm dừng để chờ thao tác I/O đĩa chậm hoàn tất \[68\]. Trong nhiều ngôn ngữ, việc truy cập đĩa có thể xảy ra một cách đáng ngạc nhiên, ngay cả khi mã không đề cập rõ ràng đến việc truy cập tệp—ví dụ: trình nạp lớp Java tải một cách lười biếng các tệp lớp khi chúng được sử dụng lần đầu, điều này có thể xảy ra bất kỳ lúc nào trong quá trình thực thi chương trình. Việc tạm dừng I/O và tạm dừng GC thậm chí có thể kết hợp với nhau để kết hợp độ trễ của chúng \[69\]. Nếu đĩa thực sự là một hệ thống tệp mạng hoặc thiết bị khối mạng (chẳng hạn như EBS của Amazon), thì độ trễ I/O còn phụ thuộc vào sự thay đổi của độ trễ mạng \[29\].
- Nếu hệ điều hành được định cấu hình để cho phép *hoán đổi sang đĩa* (*phân* *trang*), việc truy cập bộ nhớ đơn giản có thể dẫn đến lỗi trang yêu cầu tải một trang từ đĩa vào bộ nhớ.  Luồng bị tạm dừng trong khi thao tác I/O chậm này diễn ra. Nếu áp lực bộ nhớ cao, điều này có thể yêu cầu một trang khác được hoán đổi sang đĩa. Trong những trường hợp đặc biệt, hệ điều hành có thể dành phần lớn thời gian để hoán đổi các trang vào và ra khỏi bộ nhớ và thực hiện rất ít công việc thực tế (điều này được gọi là  *đập*).  Để tránh vấn đề này, tính năng phân trang thường bị vô hiệu hóa trên các máy chủ (nếu bạn muốn tắt một tiến trình để giải phóng bộ nhớ hơn là có nguy cơ bị hỏng).
- Một quy trình Unix có thể bị tạm dừng bằng cách gửi tín hiệu `SIGSTOP` cho nó, chẳng hạn bằng cách nhấn Ctrl-Z trong shell. Tín hiệu này ngay lập tức dừng quá trình nhận thêm bất kỳ chu kỳ CPU nào cho đến khi nó được tiếp tục lại với `SIGCONT`, tại thời điểm đó nó tiếp tục chạy ở nơi nó đã dừng lại.  Ngay cả khi môi trường của bạn thường không sử dụng `SIGSTOP`, nó có thể được kỹ sư vận hành vô tình gửi đi.

Tất cả những lần xuất hiện này có thể *chặn trước* luồng đang chạy tại bất kỳ thời điểm nào và tiếp tục lại nó vào một thời điểm nào đó sau đó mà luồng thậm chí không nhận thấy. Vấn đề tương tự như việc tạo mã đa luồng trên một máy duy nhất an toàn theo luồng: bạn không thể giả định bất cứ điều gì về thời gian, bởi vì các chuyển đổi ngữ cảnh tùy ý và sự song song có thể xảy ra. Khi viết mã đa luồng trên một máy, chúng ta có các công cụ khá tốt để đảm bảo an toàn cho luồng: mutexes, semaphores, bộ đếm nguyên tử, cấu trúc dữ liệu không khóa, hàng đợi chặn, v.v. Thật không may, những công cụ này không chuyển trực tiếp sang hệ thống phân tán vì hệ thống phân tán không có bộ nhớ dùng chung—chỉ có các tin nhắn được gửi qua mạng không đáng tin cậy.

Một nút trong hệ thống phân tán phải giả định rằng việc thực thi của nó có thể bị tạm dừng trong một khoảng thời gian đáng kể tại bất kỳ thời điểm nào, ngay cả khi đang thực hiện một chức năng. Trong thời gian tạm dừng, phần còn lại của thế giới tiếp tục di chuyển và thậm chí có thể tuyên bố nút bị tạm dừng đã chết vì nó không phản hồi. Cuối cùng, nút bị tạm dừng có thể tiếp tục chạy mà không hề nhận thấy rằng nó đang ở chế độ ngủ cho đến khi nó kiểm tra đồng hồ sau đó.

**Đảm bảo thời gian phản hồi** Trong nhiều ngôn ngữ lập trình và hệ điều hành, các luồng và tiến trình có thể tạm dừng trong một khoảng thời gian không giới hạn, như đã thảo luận. Những lý do tạm dừng *có thể* đó sẽ được loại bỏ nếu bạn đủ cố gắng.

Một số phần mềm chạy trong môi trường mà việc không phản hồi trong một thời gian nhất định có thể gây ra thiệt hại nghiêm trọng: máy tính điều khiển máy bay, tên lửa, robot, ô tô và các vật thể vật lý khác phải phản hồi nhanh chóng và có thể đoán trước được với đầu vào cảm biến của chúng.  Trong các hệ thống này, có một  *thời hạn* được chỉ định mà phần mềm phải phản hồi; nếu không đúng thời hạn có thể gây ra lỗi toàn bộ hệ thống. Đây được gọi là các hệ thống *thời gian thực cứng*.

### Is real-time really real?

Trong các hệ thống nhúng,  *thời gian thực* có nghĩa là hệ thống được thiết kế và kiểm tra cẩn thận để đáp ứng các đảm bảo về thời gian cụ thể trong mọi trường hợp. Ý nghĩa này trái ngược với cách sử dụng mơ hồ hơn của thuật ngữ  *thời gian thực* trên web, nơi nó mô tả các máy chủ đẩy dữ liệu đến máy khách và xử lý luồng mà không có ràng buộc về thời gian phản hồi cứng (xem Chương 11).

Ví dụ: nếu cảm biến trên ô tô của bạn phát hiện ra rằng bạn hiện đang gặp va chạm, bạn sẽ không muốn việc nhả túi khí bị trì hoãn do tạm dừng GC không thích hợp trong hệ thống nhả túi khí.

Việc cung cấp bảo đảm thời gian thực trong hệ thống cần có sự hỗ trợ từ tất cả các cấp độ của gói phần mềm: cần có *hệ điều hành thời gian thực* (RTOS) cho phép lập lịch trình các quy trình với sự phân bổ thời gian CPU được đảm bảo trong các khoảng thời gian xác định; thư viện các chức năng phải ghi lại thời gian thực hiện trong trường hợp xấu nhất của chúng; phân bổ bộ nhớ động có thể bị hạn chế hoặc không được phép hoàn toàn (trình thu gom rác thời gian thực tồn tại, nhưng ứng dụng vẫn phải đảm bảo rằng nó không giao cho GC quá nhiều việc phải làm); và một lượng lớn thử nghiệm và đo lường phải được thực hiện để đảm bảo rằng các đảm bảo được đáp ứng.

Tất cả điều này đòi hỏi một lượng lớn công việc bổ sung và hạn chế nghiêm trọng phạm vi ngôn ngữ lập trình, thư viện và công cụ có thể được sử dụng (vì hầu hết các ngôn ngữ và công cụ không cung cấp sự đảm bảo về thời gian thực). Vì những lý do này, việc phát triển hệ thống thời gian thực rất tốn kém và chúng được sử dụng phổ biến nhất trong các thiết bị nhúng quan trọng về an toàn.  Hơn nữa, “thời gian thực” không giống như “hiệu suất cao”—trên thực tế, hệ thống thời gian thực có thể có thông lượng thấp hơn vì chúng phải ưu tiên phản hồi kịp thời hơn tất cả (xem thêm “Độ trễ và việc sử dụng tài nguyên” trên trang 286).

Đối với hầu hết các hệ thống xử lý dữ liệu phía máy chủ, việc đảm bảo theo thời gian thực đơn giản là không kinh tế hoặc không phù hợp. Do đó, các hệ thống này phải chịu đựng tình trạng tạm dừng và mất ổn định đồng hồ do hoạt động trong môi trường không có thời gian thực.

### Hạn chế tác động của việc thu gom rác

Những tác động tiêu cực của việc tạm dừng quy trình có thể được giảm thiểu mà không cần dùng đến các biện pháp đảm bảo lập kế hoạch theo thời gian thực tốn kém. Thời gian chạy ngôn ngữ có một số tính linh hoạt khi lên lịch thu gom rác vì chúng có thể theo dõi tốc độ phân bổ đối tượng và bộ nhớ trống còn lại theo thời gian.

Một ý tưởng mới nổi là coi việc tạm dừng GC giống như sự cố ngừng hoạt động theo kế hoạch ngắn hạn của một nút và để các nút khác xử lý các yêu cầu từ máy khách trong khi một nút đang thu thập rác của nó. Nếu thời gian chạy có thể cảnh báo ứng dụng rằng một nút sẽ sớm yêu cầu tạm dừng GC thì ứng dụng có thể ngừng gửi yêu cầu mới đến nút đó, đợi nút đó xử lý xong các yêu cầu còn tồn đọng và sau đó thực hiện GC trong khi không có yêu cầu nào đang diễn ra. Thủ thuật này ẩn các lần tạm dừng GC khỏi máy khách và giảm phần trăm thời gian phản hồi cao \[70, 71\]. Một số hệ thống giao dịch tài chính nhạy cảm với độ trễ \[72\] sử dụng phương pháp này.

Một biến thể của ý tưởng này là chỉ sử dụng bộ thu gom rác cho các đối tượng có thời gian tồn tại ngắn (được thu thập nhanh) và khởi động lại các quy trình theo định kỳ, trước khi chúng tích lũy đủ các đối tượng có thời gian tồn tại lâu để yêu cầu GC đầy đủ của các đối tượng có thời gian tồn tại lâu \[65, 73\]. Một nút có thể được khởi động lại tại một thời điểm và lưu lượng truy cập có thể được chuyển khỏi nút đó trước khi khởi động lại theo kế hoạch, giống như trong quá trình nâng cấp luân phiên (xem Chương 4).

Các biện pháp này không thể ngăn chặn hoàn toàn việc tạm dừng thu gom rác, nhưng chúng có thể giảm tác động của chúng đối với ứng dụng một cách hữu ích.

## Kiến thức, sự thật và dối trá

Cho đến nay trong chương này, chúng ta đã khám phá những cách mà hệ thống phân tán khác với các chương trình chạy trên một máy tính: không có bộ nhớ dùng chung, chỉ có thông báo truyền qua mạng không đáng tin cậy với độ trễ thay đổi và hệ thống có thể bị lỗi một phần, đồng hồ không đáng tin cậy và tạm dừng xử lý.

Hậu quả của những vấn đề này là vô cùng mất phương hướng nếu bạn không quen với các hệ thống phân tán.  Một nút trong mạng không thể  *biết* chắc chắn bất cứ điều gì—nó chỉ có thể đoán dựa trên các tin nhắn mà nó nhận được (hoặc không nhận được) qua mạng. Một nút chỉ có thể biết nút khác đang ở trạng thái nào (nó đã lưu trữ dữ liệu gì, liệu nó có hoạt động chính xác hay không, v.v.) bằng cách trao đổi tin nhắn với nút đó. Nếu một nút từ xa không phản hồi thì không có cách nào để biết nó đang ở trạng thái nào, bởi vì các sự cố trong mạng không thể được phân biệt một cách đáng tin cậy với các sự cố tại một nút. Các cuộc thảo luận về các hệ thống này xoay quanh vấn đề triết học: Chúng ta biết điều gì là đúng hay sai trong hệ thống của mình? Chúng ta có thể chắc chắn đến mức nào về kiến thức đó nếu các cơ chế nhận thức và đo lường không đáng tin cậy?  Hệ thống phần mềm có nên tuân theo các quy luật mà chúng ta mong đợi ở thế giới vật chất, chẳng hạn như nguyên nhân và kết quả không? May mắn thay, chúng ta không cần phải đi xa đến mức tìm ra ý nghĩa của cuộc sống. Trong một hệ thống phân tán, chúng ta có thể nêu các giả định mà chúng ta đang đưa ra về hành vi (*mô hình hệ thống*) và thiết kế hệ thống thực tế theo cách đáp ứng các giả định đó. Các thuật toán có thể được chứng minh là hoạt động chính xác trong một mô hình hệ thống nhất định. Điều này có nghĩa là có thể đạt được hành vi đáng tin cậy, ngay cả khi mô hình hệ thống cơ bản cung cấp rất ít sự đảm bảo.

Tuy nhiên, mặc dù có thể làm cho phần mềm hoạt động tốt trong một mô hình hệ thống không đáng tin cậy, nhưng để làm được điều đó không phải là điều đơn giản. Trong phần còn lại của chương này, chúng ta sẽ khám phá sâu hơn các khái niệm về tri thức và sự thật trong các hệ thống phân tán, điều này sẽ giúp chúng ta suy nghĩ về các loại giả định mà chúng ta có thể đưa ra và những đảm bảo mà chúng ta có thể muốn đưa ra. Trong Chương 9 chúng ta sẽ tiếp tục xem xét một số ví dụ về hệ thống phân tán, các thuật toán cung cấp những đảm bảo cụ thể theo những giả định cụ thể.

## Sự thật được đa số xác định

Hãy tưởng tượng một mạng có lỗi không đối xứng: một nút có thể nhận tất cả các tin nhắn được gửi tới nó, nhưng mọi tin nhắn gửi đi từ nút đó đều bị rớt hoặc bị trì hoãn \[19\]. Mặc dù nút đó đang hoạt động hoàn toàn tốt và đang nhận được yêu cầu từ các nút khác nhưng các nút khác không thể nghe thấy phản hồi của nút đó.  Sau một thời gian chờ, các nút khác tuyên bố nó đã chết vì họ chưa nhận được thông tin từ nút đó. Tình huống diễn ra như một cơn ác mộng: nút nửa bị ngắt kết nối bị kéo đến nghĩa địa, vừa đá vừa la hét “Tôi chưa chết!” - nhưng vì không ai có thể nghe thấy tiếng hét của nó nên đám tang vẫn tiếp tục với quyết tâm khắc kỷ.

Trong một kịch bản ít ác mộng hơn một chút, nút bị ngắt kết nối một nửa có thể nhận thấy rằng các tin nhắn mà nó đang gửi không được các nút khác xác nhận và do đó nhận ra rằng mạng chắc chắn có lỗi. Tuy nhiên, nút này bị các nút khác tuyên bố sai là đã chết và nút bị ngắt kết nối một nửa không thể làm bất cứ điều gì về nó.

Trong trường hợp thứ ba, hãy tưởng tượng một nút trải qua thời gian tạm dừng thu thập rác kéo dài. Tất cả các luồng của nút đều được GC ưu tiên và tạm dừng trong một phút, do đó, không có yêu cầu nào được xử lý và không có phản hồi nào được gửi. Các nút khác chờ đợi, thử lại, mất kiên nhẫn và cuối cùng tuyên bố nút đó đã chết và tải nó lên xe tang. Cuối cùng, GC kết thúc và các luồng của nút tiếp tục như không có chuyện gì xảy ra.  Các nút khác rất ngạc nhiên khi nút được cho là đã chết đột nhiên ngẩng đầu ra khỏi quan tài, trong tình trạng hoàn toàn khỏe mạnh và bắt đầu trò chuyện vui vẻ với những người ngoài cuộc. Lúc đầu, nút GCing thậm chí không nhận ra rằng cả một phút đã trôi qua và nó được tuyên bố là đã chết—theo quan điểm của nó, hầu như không có thời gian trôi qua kể từ lần cuối cùng nó nói chuyện với các nút khác.

Ý nghĩa của những câu chuyện này là một nút không nhất thiết phải tin tưởng vào phán đoán của chính nó về một tình huống. Hệ thống phân tán không thể chỉ dựa vào một nút duy nhất vì nút đó có thể bị lỗi bất kỳ lúc nào, có khả năng khiến hệ thống bị kẹt và không thể phục hồi. Thay vào đó, nhiều thuật toán phân tán dựa vào  *số đại* *biểu*, nghĩa là bỏ phiếu giữa các nút (xem “Số đại biểu để đọc và viết” trên trang 179): các quyết định yêu cầu số phiếu bầu tối thiểu từ một số nút để giảm sự phụ thuộc vào bất kỳ một nút cụ thể nào.

Điều đó bao gồm các quyết định về việc tuyên bố các nút đã chết.  Nếu số nút tối thiểu tuyên bố một nút khác đã chết thì nút đó phải được coi là đã chết, ngay cả khi nút đó vẫn có vẻ còn sống. Nút riêng lẻ phải tuân theo quyết định đại biểu và từ chức.

Thông thường nhất, số đại biểu là đa số tuyệt đối của hơn một nửa số nút (mặc dù có thể có các loại số đại biểu khác). Số đại biểu đa số cho phép hệ thống tiếp tục hoạt động nếu các nút riêng lẻ bị lỗi (với ba nút, một lỗi có thể được chấp nhận; với năm nút, có thể chấp nhận hai lỗi).  Tuy nhiên, điều đó vẫn an toàn, vì chỉ có thể có một đa số trong hệ thống - không thể có hai đa số với các quyết định xung đột nhau cùng một lúc. Chúng ta sẽ thảo luận về việc sử dụng số đại biểu chi tiết hơn khi đề cập đến *thuật toán đồng thuận* trong Chương 9.

**Người dẫn đầu và ổ khóa** Thông thường, một hệ thống yêu cầu chỉ có một trong một số thứ. Ví dụ:

- Chỉ một nút được phép đứng đầu cho một phân vùng cơ sở dữ liệu, để tránh bị chia cắt não (xem “Xử lý tình trạng ngừng hoạt động của nút” trên trang 156).
- Chỉ một giao dịch hoặc khách hàng được phép giữ khóa cho một tài nguyên hoặc đối tượng cụ thể, để ngăn việc đồng thời ghi vào nó và làm hỏng nó.

**Knowledge, Truth, and Lies** **|** **301**

- Chỉ một người dùng được phép đăng ký một tên người dùng cụ thể, vì tên người dùng phải xác định duy nhất một người dùng.

Việc triển khai điều này trong hệ thống phân tán đòi hỏi phải cẩn thận: ngay cả khi một nút tin rằng đó là “người được chọn” (người đứng đầu phân vùng, người giữ khóa, người xử lý yêu cầu của người dùng đã lấy thành công tên người dùng), điều đó không nhất thiết có nghĩa là số nút tối thiểu đồng ý!  Một nút trước đây có thể là nút dẫn đầu, nhưng nếu các nút khác tuyên bố nút đó đã chết trong thời gian chờ đợi (ví dụ: do gián đoạn mạng hoặc tạm dừng GC), nút đó có thể đã bị hạ cấp và một nút lãnh đạo khác có thể đã được bầu.

Nếu một nút tiếp tục hoạt động như nút được chọn, mặc dù phần lớn các nút đã tuyên bố nó đã chết, thì nó có thể gây ra sự cố trong một hệ thống không được thiết kế cẩn thận. Một nút như vậy có thể gửi tin nhắn đến các nút khác với khả năng tự chỉ định của nó và nếu các nút khác tin vào điều đó thì toàn bộ hệ thống có thể làm điều gì đó không chính xác. Ví dụ: Hình 8-4 hiển thị lỗi hỏng dữ liệu do thực hiện khóa không chính xác. (Lỗi không phải là lý thuyết: HBase từng gặp sự cố này \[74, 75\].) Giả sử bạn muốn đảm bảo rằng một tệp trong dịch vụ lưu trữ chỉ có thể được truy cập bởi một khách hàng tại một thời điểm, vì nếu nhiều khách hàng cố gắng ghi vào đó, tệp sẽ bị hỏng. Bạn cố gắng thực hiện điều này bằng cách yêu cầu khách hàng nhận được hợp đồng thuê từ dịch vụ khóa trước khi truy cập tệp.

![Hình](/img/p324-79.jpg)

*Hình 8-4. Triển khai khóa phân tán không chính xác: khách hàng 1 tin rằng nó vẫn* *có hợp đồng thuê hợp lệ, mặc dù nó đã hết hạn và do đó làm hỏng tệp trong bộ lưu* *trữ.* Vấn đề là một ví dụ về những gì chúng ta đã thảo luận trong phần “Tạm dừng quy trình” ở trang 295: nếu khách hàng đang giữ hợp đồng thuê bị tạm dừng quá lâu thì hợp đồng thuê của họ sẽ hết hạn. Một khách hàng khác có thể có được hợp đồng thuê cho cùng một tệp và bắt đầu ghi vào tệp. Khi máy khách bị tạm dừng quay lại, nó tin rằng (không chính xác) rằng nó vẫn có hợp đồng thuê hợp lệ và tiếp tục ghi vào tệp. Kết quả là việc ghi của khách hàng bị xung đột và làm hỏng tập tin.

### Fencing tokens

Khi sử dụng khóa hoặc cho thuê để bảo vệ quyền truy cập vào một số tài nguyên, chẳng hạn như bộ lưu trữ tệp trong Hình 8-4, chúng tôi cần đảm bảo rằng một nút có niềm tin sai lầm là “người được chọn” không thể phá vỡ phần còn lại của hệ thống. Một kỹ thuật khá đơn giản để đạt được mục tiêu này được gọi là *hàng rào* và được minh họa trong Hình 8-5.

![Hình](/img/p325-80.jpg)

*Hình 8-5. Giúp truy cập vào bộ lưu trữ an toàn bằng cách chỉ cho phép ghi theo thứ* *tự tăng dần mã thông báo hàng rào.*

Giả sử rằng mỗi khi máy chủ khóa cấp khóa hoặc cho thuê, nó cũng trả về một *mã* *thông báo bảo vệ*, đây là một con số tăng lên mỗi khi khóa được cấp (ví dụ: tăng theo dịch vụ khóa). Sau đó, chúng tôi có thể yêu cầu rằng mỗi khi khách hàng gửi yêu cầu ghi tới dịch vụ lưu trữ, yêu cầu đó phải bao gồm mã thông báo hàng rào hiện tại của nó. Trong Hình 8-5, khách hàng 1 mua lại hợp đồng thuê với mã thông báo là 33, nhưng sau đó nó bị tạm dừng lâu và hợp đồng thuê hết hạn. Khách hàng 2 nhận được hợp đồng thuê với mã thông báo là 34 (con số này luôn tăng) và sau đó gửi yêu cầu ghi của nó đến dịch vụ lưu trữ, bao gồm cả mã thông báo là 34. Sau đó, khách hàng 1 hoạt động trở lại và gửi bản ghi của nó đến dịch vụ lưu trữ, bao gồm giá trị mã thông báo 33. Tuy nhiên, máy chủ lưu trữ nhớ rằng nó đã xử lý việc ghi có số mã thông báo cao hơn (34) và do đó, nó từ chối yêu cầu có mã thông báo 33.

Nếu ZooKeeper được sử dụng làm dịch vụ khóa, ID giao dịch `zxid` hoặc phiên bản nút `cversion` có thể được sử dụng làm mã thông báo hàng rào.  Vì chúng được đảm bảo là tăng đơn điệu nên chúng có các tính chất cần thiết \[74\].

Lưu ý rằng cơ chế này yêu cầu bản thân tài nguyên đóng vai trò tích cực trong việc kiểm tra mã thông báo bằng cách từ chối bất kỳ thao tác ghi nào có mã thông báo cũ hơn mã thông báo đã được xử lý—việc chỉ dựa vào khách hàng tự kiểm tra trạng thái khóa của họ là không đủ. Đối với các tài nguyên không hỗ trợ rõ ràng mã thông báo hàng rào, bạn vẫn có thể khắc phục được giới hạn (ví dụ: trong trường hợp dịch vụ lưu trữ tệp, bạn có thể bao gồm mã thông báo hàng rào trong tên tệp).  Tuy nhiên, cần phải có một số loại kiểm tra để tránh xử lý các yêu cầu bên ngoài phạm vi bảo vệ của khóa.

**Knowledge, Truth, and Lies** **|** **303**

Việc kiểm tra mã thông báo ở phía máy chủ có vẻ như là một nhược điểm, nhưng có thể coi đó là một điều tốt: thật không khôn ngoan khi một dịch vụ cho rằng các máy khách của nó sẽ luôn hoạt động tốt, bởi vì các máy khách thường được điều hành bởi những người có mức độ ưu tiên rất khác với các ưu tiên của những người đang chạy dịch vụ \[76\]. Vì vậy, bất kỳ dịch vụ nào cũng nên tự bảo vệ mình khỏi những khách hàng vô tình lạm dụng. **Lỗi Byzantine** Mã thông báo đấu kiếm có thể phát hiện và chặn một nút *vô tình* hoạt động có lỗi (ví dụ: vì nó vẫn chưa phát hiện ra rằng hợp đồng thuê của nó đã hết hạn). Tuy nhiên, nếu nút cố tình phá vỡ sự đảm bảo của hệ thống, nó có thể dễ dàng làm như vậy bằng cách gửi tin nhắn bằng mã thông báo hàng rào giả.

Trong cuốn sách này, chúng tôi giả định rằng các nút không đáng tin cậy nhưng trung thực: chúng có thể chậm hoặc không bao giờ phản hồi (do lỗi) và trạng thái của chúng có thể lỗi thời (do tạm dừng GC hoặc độ trễ mạng), nhưng chúng tôi giả định rằng nếu một nút *có* phản hồi thì đó là nói "sự thật": theo hiểu biết tốt nhất của nó, nó đang hoạt động theo các quy tắc của giao thức. Các vấn đề về hệ thống phân tán trở nên khó khăn hơn nhiều nếu có nguy cơ các nút có thể “nói dối” (gửi phản hồi bị lỗi hoặc bị hỏng tùy ý)—ví dụ: nếu một nút có thể tuyên bố đã nhận được một tin nhắn cụ thể trong khi thực tế là không. Hành vi như vậy được gọi là *lỗi của Byzantine* và vấn đề đạt được sự đồng thuận trong môi trường không tin cậy này được gọi là *Vấn đề của các tướng lĩnh Byzantine* \[77\].

### Vấn đề các vị tướng Byzantine

Bài toán các tướng Byzantine là sự khái quát hóa của cái gọi là  *Bài toán hai vị tướng* \[78\], trong đó tưởng tượng một tình huống trong đó hai tướng quân cần thống nhất về một kế hoạch tác chiến. Vì họ đã dựng trại ở hai địa điểm khác nhau nên họ chỉ có thể liên lạc bằng người đưa tin và người đưa tin đôi khi bị chậm trễ hoặc bị thất lạc (như các gói tin trong mạng). Chúng ta sẽ thảo luận vấn đề *sự đồng thuận* này trong Chương 9. Trong phiên bản Byzantine của vấn đề, có những *n* vị tướng cần phải đồng ý, và nỗ lực của họ bị cản trở bởi thực tế là có một số kẻ phản bội ở giữa họ. Hầu hết các tướng đều trung thành và do đó gửi những thông điệp trung thực, nhưng những kẻ phản bội có thể cố gắng đánh lừa và gây nhầm lẫn cho những người khác bằng cách gửi những thông điệp giả mạo hoặc không đúng sự thật (trong khi cố gắng không bị phát hiện). Người ta không biết trước những kẻ phản bội là ai. Byzantium là một thành phố cổ của Hy Lạp, sau này trở thành Constantinople, nay là Istanbul ở Thổ Nhĩ Kỳ. Không có bằng chứng lịch sử nào cho thấy các tướng lĩnh của Byzantium dễ có âm mưu và âm mưu hơn những tướng lĩnh ở nơi khác. Đúng hơn, cái tên này có nguồn gốc từ  *Byzantine* theo nghĩa  *quá phức* *tạp, quan liêu, quanh co*, được sử dụng trong chính trị từ rất lâu trước khi có máy tính \[79\]. Lamp-ort muốn chọn một quốc tịch không xúc phạm bất kỳ độc giả nào, và ông được khuyên rằng gọi nó là *Vấn đề của các tướng lĩnh Albania* không phải là một ý kiến hay \[80\].

Một hệ thống *có khả năng chịu lỗi Byzantine* nếu nó tiếp tục hoạt động chính xác ngay cả khi một số nút gặp trục trặc và không tuân thủ giao thức hoặc nếu những kẻ tấn công độc hại đang can thiệp vào mạng. Mối quan tâm này có liên quan trong một số trường hợp cụ thể. Ví dụ:

- Trong môi trường hàng không vũ trụ, dữ liệu trong bộ nhớ hoặc thanh ghi CPU của máy tính có thể bị hỏng do bức xạ, khiến nó phản ứng với các nút khác theo những cách tùy ý không thể đoán trước.  Vì lỗi hệ thống sẽ gây ra tổn thất rất lớn (ví dụ: máy bay rơi và khiến mọi người trên máy bay thiệt mạng hoặc tên lửa va chạm với Trạm vũ trụ quốc tế), nên hệ thống điều khiển chuyến bay phải chấp nhận các lỗi Byzantine \[81, 82\].
- Trong một hệ thống có nhiều tổ chức tham gia, một số người tham gia có thể cố gắng gian lận hoặc lừa gạt người khác.  Trong những trường hợp như vậy, sẽ không an toàn nếu một nút chỉ tin tưởng vào các tin nhắn của nút khác vì chúng có thể được gửi với mục đích xấu.  Ví dụ: các mạng ngang hàng như Bitcoin và các chuỗi khối khác có thể được coi là một cách để khiến các bên không tin tưởng lẫn nhau đồng ý xem giao dịch có xảy ra hay không mà không cần dựa vào cơ quan trung ương \[83\].

Tuy nhiên, trong các loại hệ thống mà chúng ta thảo luận trong cuốn sách này, chúng ta thường có thể giả định một cách an toàn rằng không có lỗi Byzantine. Trong trung tâm dữ liệu của bạn, tất cả các nút đều được tổ chức của bạn kiểm soát (vì vậy hy vọng chúng có thể được tin cậy) và mức độ bức xạ đủ thấp để hỏng bộ nhớ không phải là vấn đề lớn. Các giao thức để tạo ra các hệ thống có khả năng chịu lỗi Byzantine khá phức tạp \[84\] và các hệ thống nhúng có khả năng chịu lỗi phải dựa vào sự hỗ trợ từ cấp độ phần cứng \[81\]. Trong hầu hết các hệ thống dữ liệu phía máy chủ, chi phí triển khai các giải pháp chịu lỗi Byzantine khiến chúng không thực tế.

Các ứng dụng web cần phải lường trước hành vi tùy tiện và độc hại của các máy khách nằm dưới sự kiểm soát của người dùng cuối, chẳng hạn như trình duyệt web. Đây là lý do tại sao việc xác thực đầu vào, dọn dẹp và thoát đầu ra lại rất quan trọng: ví dụ: để ngăn chặn việc tiêm SQL và tạo tập lệnh chéo trang.  Tuy nhiên, chúng tôi thường không sử dụng các giao thức chịu lỗi Byzantine ở đây mà chỉ giao cho máy chủ quyền quyết định hành vi nào của máy khách được và không được phép. Trong các mạng ngang hàng, nơi không có cơ quan trung ương như vậy, khả năng chịu lỗi của Byzantine phù hợp hơn. Một lỗi trong phần mềm có thể được coi là lỗi Byzantine, nhưng nếu bạn triển khai cùng một phần mềm cho tất cả các nút thì thuật toán chịu lỗi Byzantine không thể cứu bạn. Hầu hết các thuật toán chịu lỗi Byzantine đều yêu cầu hơn 2/3 số nút hoạt động chính xác (tức là nếu bạn có bốn nút thì nhiều nhất một nút có thể hoạt động sai).  Để sử dụng phương pháp này để xử lý lỗi, bạn sẽ phải có bốn triển khai độc lập của cùng một phần mềm và hy vọng rằng lỗi chỉ xuất hiện ở một trong bốn triển khai.

**Knowledge, Truth, and Lies** **|** **305**

Tương tự, sẽ rất hấp dẫn nếu một giao thức có thể bảo vệ chúng ta khỏi các lỗ hổng, xâm phạm bảo mật và các cuộc tấn công độc hại.  Thật không may, điều này cũng không thực tế: trong hầu hết các hệ thống, nếu kẻ tấn công có thể xâm phạm một nút, chúng có thể xâm phạm tất cả các nút đó, vì có thể chúng đang chạy cùng một phần mềm. Do đó, các cơ chế truyền thống (xác thực, kiểm soát truy cập, mã hóa, tường lửa, v.v.) tiếp tục là biện pháp bảo vệ chính chống lại những kẻ tấn công.

**Các hình thức nói dối yếu ớt** Mặc dù chúng tôi giả định rằng các nút nói chung là trung thực, nhưng có thể đáng để bổ sung các cơ chế vào phần mềm nhằm bảo vệ chống lại các hình thức “nói dối” yếu—ví dụ: các thông báo không hợp lệ do sự cố phần cứng, lỗi phần mềm và cấu hình sai. Các cơ chế bảo vệ như vậy không phải là khả năng chịu lỗi Byzantine toàn diện, vì chúng sẽ không chống lại được một đối thủ kiên quyết, tuy nhiên chúng là những bước đơn giản và thực tế để hướng tới độ tin cậy tốt hơn. Ví dụ:

- Các gói mạng đôi khi bị hỏng do sự cố phần cứng hoặc lỗi trong hệ điều hành, trình điều khiển, bộ định tuyến, v.v. Thông thường, các gói bị hỏng được phát hiện bởi tổng kiểm tra được tích hợp trong TCP và UDP, nhưng đôi khi chúng tránh bị phát hiện \[85, 86, 87\].  Các biện pháp đơn giản thường đủ để bảo vệ chống lại sự tham nhũng đó, chẳng hạn như tổng kiểm tra trong giao thức cấp ứng dụng.
- Ứng dụng có thể truy cập công khai phải vệ sinh cẩn thận mọi thông tin đầu vào từ người dùng, chẳng hạn như kiểm tra xem giá trị có nằm trong phạm vi hợp lý hay không và giới hạn kích thước của chuỗi để ngăn chặn việc từ chối dịch vụ thông qua việc phân bổ bộ nhớ lớn. Một dịch vụ nội bộ đằng sau tường lửa có thể thoát khỏi việc kiểm tra đầu vào ít nghiêm ngặt hơn, nhưng một số kiểm tra độ chính xác cơ bản của các giá trị (ví dụ: trong phân tích cú pháp giao thức \[85\]) là một ý tưởng hay.
- Máy khách NTP có thể được cấu hình với nhiều địa chỉ máy chủ. Khi đồng bộ hóa, máy khách sẽ liên hệ với tất cả chúng, ước tính lỗi của chúng và kiểm tra xem phần lớn các máy chủ có đồng ý về một khoảng thời gian nào đó hay không. Miễn là hầu hết các máy chủ đều ổn, máy chủ NTP bị định cấu hình sai đang báo cáo thời gian không chính xác sẽ được phát hiện dưới dạng ngoại lệ và bị loại khỏi quá trình đồng bộ hóa \[37\]. Việc sử dụng nhiều máy chủ giúp NTP mạnh mẽ hơn so với việc chỉ sử dụng một máy chủ.

### Mô hình hệ thống và thực tế

Nhiều thuật toán đã được thiết kế để giải quyết các vấn đề của hệ thống phân tán—ví dụ, chúng ta sẽ xem xét các giải pháp cho vấn đề đồng thuận trong Chương 9. Để hữu ích, các thuật toán này cần phải xử lý các lỗi khác nhau của hệ thống phân tán mà chúng ta đã thảo luận trong chương này.

Các thuật toán cần được viết theo cách không phụ thuộc quá nhiều vào chi tiết cấu hình phần cứng và phần mềm mà chúng chạy trên đó.  Cái này ở lần lượt yêu cầu chúng ta bằng cách nào đó phải chính thức hóa các loại lỗi mà chúng ta mong đợi sẽ xảy ra trong một hệ thống.  Chúng tôi thực hiện điều này bằng cách xác định một *mô hình hệ thống*, đây là một mô hình trừu tượng mô tả những điều mà thuật toán có thể giả định. Liên quan đến các giả định về thời gian, ba mô hình hệ thống được sử dụng phổ biến:

*Mô hình đồng bộ* Mô hình đồng bộ giả định độ trễ mạng bị giới hạn, các khoảng dừng quá trình bị giới hạn và lỗi đồng hồ bị giới hạn. Điều này không có nghĩa là đồng hồ được đồng bộ hóa chính xác hoặc độ trễ mạng bằng 0; điều đó chỉ có nghĩa là bạn biết rằng độ trễ, tạm dừng và độ lệch đồng hồ của mạng sẽ không bao giờ vượt quá một số giới hạn trên cố định \[88\]. Mô hình đồng bộ không phải là mô hình thực tế của hầu hết các hệ thống thực tế, bởi vì (như đã thảo luận trong chương này) có xảy ra độ trễ và tạm dừng không giới hạn. *Mô hình đồng bộ một phần* Đồng bộ một phần có nghĩa là một hệ thống hoạt động giống như một hệ thống đồng bộ *trong hầu hết thời gian*, nhưng đôi khi nó vượt quá giới hạn về độ trễ mạng, tạm dừng quá trình và độ lệch đồng hồ \[88\]. Đây là mô hình thực tế của nhiều hệ thống: hầu hết các mạng và quy trình đều hoạt động khá tốt—nếu không thì chúng ta sẽ không bao giờ có thể hoàn thành được bất kỳ điều gì—nhưng chúng ta phải tính đến thực tế là mọi giả định về thời gian đôi khi có thể bị phá vỡ. Khi điều này xảy ra, độ trễ mạng, tạm dừng và lỗi đồng hồ có thể trở nên lớn tùy ý.

*Mô hình không đồng bộ* Trong mô hình này, thuật toán không được phép đưa ra bất kỳ giả định về thời gian nào—trên thực tế, nó thậm chí không có đồng hồ (vì vậy nó không thể sử dụng thời gian chờ). Một số thuật toán có thể được thiết kế cho mô hình không đồng bộ, nhưng nó rất hạn chế. Hơn nữa, bên cạnh vấn đề về thời gian, chúng ta phải xem xét lỗi nút.  Ba mô hình hệ thống phổ biến nhất cho các nút là:

*Lỗi dừng sự cố* Trong mô hình dừng sự cố, một thuật toán có thể giả định rằng một nút chỉ có thể bị lỗi theo một cách, đó là do sự cố.  Điều này có nghĩa là nút đó có thể đột ngột ngừng phản hồi bất kỳ lúc nào và sau đó nút đó sẽ biến mất vĩnh viễn—nó không bao giờ quay trở lại.

*Lỗi khôi phục sự cố* Chúng tôi giả định rằng các nút có thể gặp sự cố bất cứ lúc nào và có thể bắt đầu phản hồi lại sau một khoảng thời gian không xác định. Trong mô hình khôi phục sự cố, các nút được coi là có bộ lưu trữ ổn định (tức là bộ lưu trữ đĩa không biến đổi) được bảo toàn trong các sự cố, trong khi trạng thái trong bộ nhớ được coi là bị mất. *Lỗi Byzantine (tùy ý)*

Các nút có thể làm bất cứ điều gì, bao gồm cả việc cố lừa và đánh lừa các nút khác, như được mô tả ở phần trước.

**Knowledge, Truth, and Lies** **|** **307**

Để lập mô hình các hệ thống thực, mô hình đồng bộ một phần có lỗi khắc phục sự cố nói chung là mô hình hữu ích nhất.  Nhưng các thuật toán phân tán xử lý mô hình đó như thế nào?

**Tính đúng đắn của thuật toán** Để xác định ý nghĩa của một thuật toán *chính xác*, chúng ta có thể mô tả *các thuộc* *tính* của nó. Ví dụ, đầu ra của một thuật toán sắp xếp có đặc tính là đối với bất kỳ hai phần tử riêng biệt nào của danh sách đầu ra, phần tử ở xa hơn về bên trái sẽ nhỏ hơn phần tử ở xa hơn về bên phải. Đó chỉ đơn giản là một cách chính thức để xác định ý nghĩa của việc sắp xếp một danh sách.

Tương tự, chúng ta có thể viết ra các thuộc tính mà chúng ta muốn của một thuật toán phân tán để xác định thế nào là đúng. Ví dụ: nếu chúng tôi đang tạo mã thông báo hàng rào cho khóa (xem “Mã thông báo hàng rào” trên trang 303), chúng tôi có thể yêu cầu thuật toán phải có các thuộc tính sau:

*Tính độc đáo* Không có hai yêu cầu nào về mã thông báo đấu kiếm trả về cùng một giá trị.

*Trình tự đơn điệu* Nếu yêu cầu *x* trả về mã thông báo *tx* và yêu cầu *y* trả về mã thông báo *ty* và *x* hoàn thành trước khi *y* bắt đầu, thì *tx* &lt; *ty*.

*Tính sẵn có* Nút yêu cầu mã thông báo hàng rào và không gặp sự cố cuối cùng sẽ nhận được phản hồi.

Một thuật toán đúng trong một số mô hình hệ thống nếu nó luôn thỏa mãn các thuộc tính của nó trong mọi tình huống mà chúng ta giả định có thể xảy ra trong mô hình hệ thống đó. Nhưng điều này có ý nghĩa như thế nào? Nếu tất cả các nút đều gặp sự cố hoặc tất cả độ trễ của mạng đột nhiên kéo dài vô tận thì sẽ không có thuật toán nào có thể hoàn thành được mọi việc.

**An toàn và sống động** Để làm rõ tình hình, cần phân biệt giữa hai loại thuộc tính khác nhau: thuộc tính  *an* *toàn* và  *tính sống động*.  Trong ví dụ vừa đưa ra,  *tính duy nhất* và  *trình tự đơn điệu* là các thuộc tính an toàn, nhưng *tính sẵn có* là thuộc tính có tính sống động.

Điều gì phân biệt hai loại tài sản? Điều đáng chú ý là các đặc tính sống động thường bao gồm từ “cuối cùng” trong định nghĩa của chúng.  (Và vâng, bạn đã đoán được rồi— *tính nhất quán cuối cùng* là một đặc tính sống động \[89\].)

An toàn thường được định nghĩa một cách không chính thức là *không có điều gì xấu xảy ra* và sự sống động là *cuối cùng điều gì đó tốt đẹp cũng xảy ra*. Tuy nhiên, tốt nhất bạn không nên tìm hiểu quá nhiều về những định nghĩa không chính thức đó, vì ý nghĩa tốt và xấu mang tính chủ quan. Các định nghĩa thực tế về sự an toàn và tính sống động là chính xác và mang tính toán học \[90\]:

- Nếu một thuộc tính an toàn bị vi phạm, chúng tôi có thể chỉ ra một thời điểm cụ thể mà tại đó nó bị hỏng (ví dụ: nếu thuộc tính duy nhất bị vi phạm, chúng tôi có thể xác định hoạt động cụ thể trong đó mã thông báo hàng rào trùng lặp được trả về). Sau khi một đặc tính an toàn đã bị vi phạm, hành vi vi phạm đó không thể sửa chữa được—thiệt hại đã xảy ra rồi.
- Thuộc tính liveness hoạt động theo cách khác: nó có thể không giữ được tại một thời điểm nào đó (ví dụ: một nút có thể đã gửi yêu cầu nhưng chưa nhận được phản hồi), nhưng luôn có hy vọng rằng nó có thể được đáp ứng trong tương lai (cụ thể là bằng cách nhận được phản hồi).

Một lợi thế của việc phân biệt giữa thuộc tính an toàn và thuộc tính sống là nó giúp chúng ta giải quyết các mô hình hệ thống khó khăn.  Đối với các thuật toán phân tán, thông thường yêu cầu các đặc tính an toàn *luôn luôn* được giữ nguyên trong mọi tình huống có thể xảy ra của mô hình hệ thống \[88\]. Nghĩa là, ngay cả khi tất cả các nút gặp sự cố hoặc toàn bộ mạng bị lỗi, thuật toán vẫn phải đảm bảo rằng nó không trả về kết quả sai (tức là các đặc tính an toàn vẫn được thỏa mãn).

Tuy nhiên, với các thuộc tính độ sống, chúng tôi được phép đưa ra cảnh báo: ví dụ: chúng tôi có thể nói rằng một yêu cầu chỉ cần nhận được phản hồi nếu phần lớn các nút không gặp sự cố và chỉ khi mạng cuối cùng phục hồi sau khi ngừng hoạt động. Định nghĩa của mô hình đồng bộ một phần yêu cầu cuối cùng hệ thống sẽ quay trở lại trạng thái đồng bộ - nghĩa là bất kỳ khoảng thời gian gián đoạn mạng nào chỉ kéo dài trong một khoảng thời gian hữu hạn và sau đó được sửa chữa.

**Ánh xạ các mô hình hệ thống vào thế giới thực** Các thuộc tính an toàn và sống động cũng như các mô hình hệ thống rất hữu ích cho việc suy luận về tính đúng đắn của thuật toán phân tán.  Tuy nhiên, khi triển khai một thuật toán trong thực tế, những sự thật lộn xộn của thực tế lại quay trở lại khiến bạn đau đầu và rõ ràng là mô hình hệ thống là một sự trừu tượng đơn giản hóa của thực tế. Ví dụ: các thuật toán trong mô hình khôi phục sự cố thường giả định rằng dữ liệu trong bộ lưu trữ ổn định vẫn tồn tại sau sự cố. Tuy nhiên, điều gì sẽ xảy ra nếu dữ liệu trên đĩa bị hỏng hoặc dữ liệu bị xóa do lỗi phần cứng hoặc cấu hình sai \[91\]? Điều gì xảy ra nếu máy chủ có lỗi phần sụn và không nhận dạng được ổ cứng khi khởi động lại, mặc dù các ổ đĩa đã được gắn chính xác vào máy chủ \[92\]?

Các thuật toán đại biểu (xem “Số đại biểu để đọc và viết” trên trang 179) dựa vào một nút ghi nhớ dữ liệu mà nó tuyên bố đã lưu trữ. Nếu một nút có thể bị mất trí nhớ và quên dữ liệu được lưu trữ trước đó, điều đó sẽ phá vỡ điều kiện đại biểu và do đó phá vỡ tính chính xác của thuật toán. Có lẽ cần phải có một mô hình hệ thống mới, trong đó chúng tôi giả định rằng bộ lưu trữ ổn định hầu hết vẫn tồn tại sau các sự cố nhưng đôi khi có thể bị mất. Nhưng mô hình đó sau đó trở nên khó giải thích hơn.

**Knowledge, Truth, and Lies** **|** **309**

Mô tả lý thuyết của một thuật toán có thể tuyên bố rằng một số điều nhất định được giả định đơn giản là không xảy ra—và trong các hệ thống không phải của Byzantine, chúng ta thực sự phải đưa ra một số giả định về các lỗi có thể và không thể xảy ra. Tuy nhiên, việc triển khai thực tế có thể vẫn phải bao gồm mã để xử lý trường hợp xảy ra điều gì đó được cho là không thể xảy ra, ngay cả khi việc xử lý đó tóm gọn lại là `printf("Sucks to` `be you")` và `exit(666)`—tức là để con người vận hành dọn dẹp mớ hỗn độn \[93\]. (Đây được cho là sự khác biệt giữa khoa học máy tính và công nghệ phần mềm.)

Điều đó không có nghĩa là các mô hình hệ thống trừu tượng, mang tính lý thuyết là vô giá trị – hoàn toàn ngược lại.  Chúng cực kỳ hữu ích trong việc chắt lọc sự phức tạp của các hệ thống thực thành một tập hợp lỗi có thể quản lý được mà chúng ta có thể lý giải, để chúng ta có thể hiểu vấn đề và cố gắng giải quyết nó một cách có hệ thống. Chúng ta có thể chứng minh các thuật toán đúng bằng cách chỉ ra rằng các thuộc tính của chúng luôn đúng trong một số mô hình hệ thống. Việc chứng minh một thuật toán đúng không có nghĩa là *việc triển khai* của nó trên hệ thống thực nhất thiết sẽ luôn hoạt động chính xác. Nhưng đó là bước đầu tiên rất tốt, bởi vì phân tích lý thuyết có thể phát hiện ra các vấn đề trong một thuật toán có thể vẫn ẩn giấu trong một thời gian dài trong hệ thống thực và điều đó chỉ khiến bạn khó chịu khi các giả định của bạn (ví dụ: về thời gian) bị thất bại do những trường hợp bất thường.  Phân tích lý thuyết và thử nghiệm thực nghiệm đều quan trọng như nhau. **Tóm tắt** Trong chương này chúng ta đã thảo luận về một loạt các vấn đề có thể xảy ra trong các hệ thống phân tán, bao gồm:

- Bất cứ khi nào bạn cố gắng gửi một gói qua mạng, nó có thể bị mất hoặc bị trì hoãn tùy ý.  Tương tự như vậy, thư trả lời có thể bị thất lạc hoặc bị trì hoãn, vì vậy nếu không nhận được thư trả lời, bạn sẽ không biết liệu tin nhắn có được gửi đến hay không.
- Đồng hồ của một nút có thể không đồng bộ đáng kể với các nút khác (mặc dù bạn đã nỗ lực hết sức để thiết lập NTP), nó có thể đột ngột nhảy về phía trước hoặc quay ngược thời gian và việc dựa vào nó là rất nguy hiểm vì rất có thể bạn không có thước đo chính xác về khoảng thời gian lỗi của đồng hồ.
- Một quy trình có thể tạm dừng trong một khoảng thời gian đáng kể tại bất kỳ thời điểm nào trong quá trình thực thi của nó (có thể do trình thu gom rác ngừng hoạt động), bị các nút khác tuyên bố là đã chết và sau đó quay trở lại hoạt động mà không nhận ra rằng nó đã bị tạm dừng.

Việc  *lỗi một phần* như vậy có thể xảy ra là đặc điểm xác định của hệ thống phân tán.  Bất cứ khi nào phần mềm cố gắng thực hiện bất kỳ điều gì liên quan đến các nút khác, có khả năng đôi khi phần mềm đó có thể bị lỗi hoặc ngẫu nhiên chạy chậm hoặc không phản hồi (và cuối cùng là hết thời gian chờ). Trong các hệ thống phân tán, chúng tôi cố gắng xây dựng khả năng chịu đựng khả năng xảy ra lỗi từng phần trong phần mềm, sao cho toàn bộ hệ thống có thể tiếp tục hoạt động ngay cả khi một số bộ phận cấu thành của nó bị hỏng.

Để chịu đựng lỗi, bước đầu tiên là *phát hiện* chúng, nhưng ngay cả điều đó cũng khó. Hầu hết các hệ thống không có cơ chế chính xác để phát hiện xem nút có bị lỗi hay không, vì vậy hầu hết các thuật toán phân tán đều dựa vào thời gian chờ để xác định xem nút từ xa có còn khả dụng hay không.  Tuy nhiên, thời gian chờ không thể phân biệt giữa lỗi mạng và lỗi nút, đồng thời độ trễ mạng thay đổi đôi khi khiến nút bị nghi ngờ là bị lỗi. Hơn nữa, đôi khi một nút có thể ở trạng thái xuống cấp: ví dụ: giao diện mạng Gigabit có thể đột ngột giảm thông lượng xuống 1 Kb/s do lỗi trình điều khiển \[94\]. Một nút “khập khiễng” nhưng chưa chết như vậy có thể còn khó xử lý hơn một nút hoàn toàn bị hỏng.

Một khi một lỗi được phát hiện, việc làm cho hệ thống chịu đựng lỗi đó cũng không phải là điều dễ dàng: không có biến toàn cục, không có bộ nhớ dùng chung, không có kiến thức chung hoặc bất kỳ loại trạng thái chia sẻ nào khác giữa các máy.  Các nút thậm chí không thể đồng ý về thời gian, chứ đừng nói đến bất cứ điều gì sâu sắc hơn.  Cách duy nhất thông tin có thể truyền từ nút này sang nút khác là gửi nó qua mạng không đáng tin cậy. Các quyết định quan trọng không thể được đưa ra một cách an toàn bởi một nút duy nhất, vì vậy chúng tôi yêu cầu các giao thức tranh thủ sự trợ giúp từ các nút khác và cố gắng đạt được số đại biểu nhất trí. Nếu bạn đã quen viết phần mềm theo sự hoàn hảo về mặt toán học được lý tưởng hóa của một máy tính, trong đó cùng một thao tác luôn trả về cùng một kết quả một cách xác định, thì việc chuyển sang thực tế vật lý lộn xộn của các hệ thống phân tán có thể hơi sốc. Ngược lại, các kỹ sư hệ thống phân tán thường coi một vấn đề là tầm thường nếu nó có thể được giải quyết trên một máy tính \[5\], và thực sự ngày nay một máy tính có thể làm được rất nhiều việc \[95\]. Nếu bạn có thể tránh mở hộp Pandora và chỉ giữ mọi thứ trên một máy duy nhất thì bạn nên làm như vậy.

Tuy nhiên, như đã thảo luận trong phần giới thiệu Phần II, khả năng mở rộng không phải là lý do duy nhất khiến bạn muốn sử dụng hệ thống phân tán. Khả năng chịu lỗi và độ trễ thấp (bằng cách đặt dữ liệu gần về mặt địa lý với người dùng) là những mục tiêu quan trọng như nhau và những điều đó không thể đạt được chỉ bằng một nút duy nhất. Trong chương này, chúng ta cũng đã đi sâu vào một số vấn đề để khám phá xem liệu tính không đáng tin cậy của mạng, đồng hồ và quy trình có phải là một quy luật tất yếu của tự nhiên hay không. Chúng tôi thấy rằng không phải vậy: có thể đưa ra những đảm bảo về phản hồi theo thời gian thực và độ trễ giới hạn trong mạng, nhưng làm như vậy rất tốn kém và dẫn đến việc sử dụng tài nguyên phần cứng thấp hơn. Hầu hết các hệ thống không quan trọng về an toàn đều chọn giá rẻ và không đáng tin cậy thay vì đắt tiền và đáng tin cậy. Chúng tôi cũng đề cập đến siêu máy tính, vốn có các thành phần đáng tin cậy và do đó phải dừng và khởi động lại hoàn toàn khi một thành phần bị lỗi.  Ngược lại, các hệ thống phân tán có thể chạy mãi mãi mà không bị gián đoạn ở cấp độ dịch vụ, bởi vì tất cả các lỗi và việc bảo trì có thể được xử lý ở cấp độ nút—ít nhất là trong theory. (In practice, if a bad configuration change is rolled out to all nodes, that will still bring a distributed system to its knees.)

This chapter has been all about problems, and has given us a bleak outlook. In the next chapter we will move on to solutions, and discuss some algorithms that have been designed to cope with all the problems in distributed systems.

### References

\[1\] Mark Cavage: “There’s Just No Getting Around It: You’re Building a Distributed System,” *ACM Queue*, volume 11, number 4, pages 80-89, April 2013. doi: 10.1145/2466486.2482856 \[2\] Jay Kreps: “Getting Real About Distributed System Reliability,” *blog.empathy‐* *box.com*, March 19, 2012.

\[3\] Sydney Padua: *The Thrilling Adventures of Lovelace and Babbage: The (Mostly)* *True Story of the First Computer*. Particular Books, April 2015. ISBN: 978-0-141-98151-2 \[4\] Coda Hale: “You Can’t Sacrifice Partition Tolerance,” *codahale.com*, October 7, 2010.

\[5\] Jeff Hodges: “Notes on Distributed Systems for Young Bloods,” *somethingsimi‐* *lar.com*, January 14, 2013.

\[6\] Antonio Regalado: “Who Coined ‘Cloud Computing’?,” *technologyreview.com*, October 31, 2011.

\[7\] Luiz André Barroso, Jimmy Clidaras, and Urs Hölzle: “The Datacenter as a Com‐ puter: An Introduction to the Design of Warehouse-Scale Machines, Second Edi‐ tion,” *Synthesis Lectures on Computer Architecture*, volume 8, number 3, Morgan & Claypool Publishers, July 2013. doi:10.2200/S00516ED2V01Y201306CAC024, ISBN: 978-1-627-05010-4 \[8\] David Fiala, Frank Mueller, Christian Engelmann, et al.: “Detection and Correc‐ tion of Silent Data Corruption for Large-Scale High-Performance Computing,” at *International Conference for High Performance Computing, Networking, Storage and* *Analysis* (SC12), November 2012.

\[9\] Arjun Singh, Joon Ong, Amit Agarwal, et al.: “Jupiter Rising: A Decade of Clos Topologies and Centralized Control in Google’s Datacenter Network,” at *Annual* *Conference of the ACM Special Interest Group on Data Communication* (SIGCOMM), August 2015. doi:10.1145/2785956.2787508 \[10\] Glenn K. Lockwood: “Hadoop’s Uncomfortable Fit in HPC,” *glennklock‐* *wood.blogspot.co.uk*, May 16, 2014.

\[11\] John von Neumann: “Logic xác suất và sự tổng hợp các sinh vật đáng tin cậy từ các thành phần không đáng tin cậy,” trong *Nghiên cứu Automata (AM-34)*, do Claude E. Shannon và John McCarthy biên tập, Nhà xuất bản Đại học Princeton, 1956. ISBN: 978-0-691-07916-5 \[12\] Richard W. Hamming: *Nghệ thuật thực hiện khoa học và kỹ thuật*. Taylor & Francis, 1997. ISBN: 978-9-056-99500-3 \[13\] Claude E. Shannon: “Một lý thuyết toán học về giao tiếp,” *Tạp chí kỹ thuật hệ* *thống Bell*, tập 27, số 3, trang 379–423 và 623–656, tháng 7 năm 1948.

\[14\] Peter Bailis và Kyle Kingsbury: “Mạng đáng tin cậy,”  *Hàng đợi ACM*, tập 12, số 7, trang 48-55, tháng 7 năm 2014. doi:10.1145/2639988.2639988 \[15\] Joshua B. Leners, Trinabh Gupta, Marcos K. Aguilera và Michael Walfish: “Thuần hóa sự không chắc chắn trong hệ thống phân tán với sự trợ giúp từ mạng,” tại *Hội nghị châu Âu lần thứ 10 về hệ thống máy tính* (EuroSys), tháng 4 năm 2015. doi: 10.1145/2741948.2741976 \[16\] Phillipa Gill, Navendu Jain và Nachiappan Nagappan: “Tìm hiểu về lỗi mạng trong trung tâm dữ liệu: Đo lường, phân tích và ý nghĩa,” tại  *Hội nghị ACM* *SIGCOMM*, tháng 8 năm 2011. doi:10.1145/2018436.2018477

\[17\] Mark Imbriaco: “Thời gian ngừng hoạt động Thứ Bảy tuần trước,” *github.com*, ngày 26 tháng 12 năm 2012.

\[18\] Will Oremus: “Internet toàn cầu đang bị cá mập tấn công, các công ty Google Con‐,” *slate.com*, ngày 15 tháng 8 năm 2014.

\[19\] Marc A. Donges: “Re: thẻ bnx2 liên tục ngoại tuyến,” Tin nhắn tới danh sách gửi thư Linux *netdev*, *spinics.net*, ngày 13 tháng 9 năm 2012.

\[20\] Kyle Kingsbury: “Có thể gọi cho tôi: Elaticsearch,” *aphyr.com*, ngày 15 tháng 6 năm 2014.

\[21\] Salvatore Sanfilippo: “Một vài lập luận về các thuộc tính Redis Sentinel và các kịch bản thất bại,” *antirez.com*, ngày 21 tháng 10 năm 2014.

\[22\] Bert Hubert: “Trang SO\_LINGER cuối cùng, hoặc: Tại sao TCP của tôi không đáng tin cậy,” *blog.netherlabs.nl*, ngày 18 tháng 1 năm 2009.

\[23\] Nicolas Liochon: “CAP: Nếu tất cả những gì bạn có là thời gian chờ, mọi thứ trông giống như một phân vùng,” *blog.thislongrun.com*, ngày 25 tháng 5 năm 2015.

\[24\] Jerome H. Saltzer, David P. Reed và David D. Clark: “Các lập luận từ đầu đến cuối trong thiết kế hệ thống,”  *Giao dịch ACM trên hệ thống máy tính*, tập 2, số 4, trang 277–288, tháng 11 năm 1984. doi:10.1145/357401.357402 \[25\] Matthew P. Grosvenor, Malte Schwarzkopf, Ionel Gog, và những người khác: “Hàng đợi không quan trọng khi bạn có thể NHẢY chúng!,” tại  *Hội nghị chuyên đề* *USENIX lần thứ 12 về Thiết kế và Triển khai Hệ thống Mạng* (NSDI), tháng 5 năm 2015.

\[26\] Guohui Wang và T. S. Eugene Ng: “Tác động của ảo hóa đến hiệu suất mạng của Trung tâm dữ liệu Amazon EC2,” tại *Hội nghị quốc tế IEEE lần thứ 29 về truyền* *thông máy tính* (INFOCOM), tháng 3 năm 2010. doi:10.1109/INFCOM. 2010.5461931 \[27\] Van Jacobson: “Kiểm soát và tránh tắc nghẽn,” tại  *Hội nghị chuyên đề ACM về* *Kiến trúc và Giao thức Truyền thông* (SIGCOMM), tháng 8 năm 1988. doi: 10.1145/52324.52356 \[28\] Brandon Philips: “etcd: Khóa phân tán và khám phá dịch vụ,” tại *Vòng lặp kỳ lạ*, tháng 9 năm 2014.

\[29\] Steve Newman: “Một cái nhìn có hệ thống về I/O EC2,”  *blog.scalyr.com*, ngày 16 tháng 10 năm 2012.

\[30\] Naohiro Hayashibara, Xavier Défago, Rami Yared và Takuya Katayama: “Máy phát hiện lỗi lũy kế ϕ,” Viện Khoa học và Công nghệ Tiên tiến Nhật Bản, Trường Khoa học Thông tin, Báo cáo Kỹ thuật IS-RR-2004-010, tháng 5 năm 2004.

\[31\] Jeffrey Wang: “Trình phát hiện lỗi tích lũy Phi,”  *ternarysearch.blogspot.co.uk*, ngày 11 tháng 8 năm 2013.

\[32\] Srinivasan Keshav:  *Phương pháp tiếp cận kỹ thuật đối với mạng máy tính:* *Mạng ATM, Internet và Mạng điện thoại*.  Addison-Wesley Professional, tháng 5 năm 1997. ISBN: 978-0-201-63442-6 \[33\] Cisco, “Mạng kỹ thuật số dịch vụ tích hợp,” *docwiki.cisco.com*.

\[34\] Othmar Kyas: *Mạng ATM*. Nhà xuất bản Thomson Quốc tế, 1995. ISBN: 978-1-850-32128-6

\[35\] “Câu hỏi thường gặp về InfiniBand,” Mellanox Technologies, ngày 22 tháng 12 năm 2014.

\[36\] Jose Renato Santos, Yoshio Turner và G. (John) Janakiraman: “Kiểm soát tắc nghẽn đầu cuối cho InfiniBand,” tại  *Hội nghị chung thường niên lần thứ 22 của Hiệp* *hội Máy tính và Truyền thông IEEE* (INFOCOM), tháng 4 năm 2003. Cũng được xuất bản bởi Phòng thí nghiệm HP Palo Alto, Báo cáo Công nghệ HPL-2002-359. doi:10.1109/INFCOM. 2003.1208949 \[37\] Ulrich Windl, David Dalton, Marc Martinec và Dale R. Worley: “Câu hỏi thường gặp về NTP và HOWTO,” *ntp.org*, tháng 11 năm 2006.

\[38\] John Graham-Cumming: “Làm thế nào và tại sao giây nhuận ảnh hưởng đến DNS của Cloudflare,” *blog.cloudflare.com*, ngày 1 tháng 1 năm 2017.

\[39\] David Holmes: “Bên trong Hotspot VM: Đồng hồ, Bộ hẹn giờ và Sự kiện Lập kế hoạch – Phần I – Windows,” *blogs.oracle.com*, ngày 2 tháng 10 năm 2006.

\[40\] Steve Loughran: “Thời gian trên máy chủ đa lõi, nhiều ổ cắm,” *stevelough-ran.blogspot.co.uk*, ngày 17 tháng 9 năm 2015.

\[41\] James C. Corbett, Jeffrey Dean, Michael Epstein và những người khác: “Spanner: Cơ sở dữ liệu phân phối toàn cầu của Google,” tại  *Hội nghị chuyên đề* *USENIX lần thứ 10 về thiết kế và triển khai hệ điều hành* (OSDI), tháng 10 năm 2012. \[42\] M. Caporaloni và R. Ambrosini: “Đồng hồ máy tính cá nhân có thể theo dõi chặt chẽ đến mức độ nào về thời gian UTC qua Internet?” *Tạp chí Vật lý Châu Âu*, tập 23, số 4, trang L17–L21, tháng 6 năm 2012. doi:10.1088/0143-0807/23/4/103 \[43\] Nelson Minar: “Khảo sát về Mạng lưới NTP,” *alumni.media.mit.edu*, tháng 12 năm 1999.

\[44\] Viliam Holub: “Đồng bộ hóa đồng hồ trong cụm Cassandra Pt. 1 – Vấn đề,” *blog.logentries.com*, ngày 14 tháng 3 năm 2014.

\[45\] Poul-Henning Kamp: “Cuộc chiến một giây (Bạn sẽ chết lúc nào?),” *Hàng đợi* *ACM*, tập 9, số 4, trang 44–48, tháng 4 năm 2011. doi: 10.1145/1966989.1967009

\[46\] Nelson Minar: “Nhảy vọt thứ hai làm sập một nửa Internet,”  *somebits.com*, ngày 3 tháng 7 năm 2012.

\[47\] Christopher Pascoe: “Thời gian, Công nghệ và Những giây nhảy vọt,” *googleblog.blog-spot.co.uk*, ngày 15 tháng 9 năm 2011.

\[48\] Mingxue Zhao và Jeff Barr: “Hãy nhìn trước khi bạn nhảy vọt – Bước nhảy vọt thứ hai sắp tới và AWS,” *aws.amazon.com*, ngày 18 tháng 5 năm 2015.

\[49\] Darryl Veitch và Kanthaiah Vijayalayan: “Thời gian mạng và Giây nhuận năm 2015,” tại  *Hội nghị quốc tế lần thứ 17 về đo lường thụ động và chủ động* (PAM), tháng 4 năm 2016. doi:10.1007/978-3-319-30505-9\_29 \[50\] “Tính giờ trong máy ảo VMware,” Hướng dẫn thông tin, VMware, Inc., tháng 12 năm 2011.

\[51\] “MiFID II / MiFIR: Tiêu chuẩn thực hiện và kỹ thuật quy định - Phụ lục I (Dự thảo),” Cơ quan Thị trường và Chứng khoán Châu Âu, Báo cáo ESMA/2015/1464, tháng 9 năm 2015.

\[52\] Luke Bigum: “Giải quyết việc đồng bộ hóa đồng hồ MiFID II với mức chi tiêu tối thiểu (Phần 1),” *lmax.com*, ngày 27 tháng 11 năm 2015.

\[53\] Kyle Kingsbury: “Có thể gọi cho tôi: Cassandra,” *aphyr.com*, ngày 24 tháng 9 năm 2013.

\[54\] John Daily: “Đồng hồ rất tệ, hoặc Chào mừng đến với thế giới tuyệt vời của các hệ thống phân tán,” *basho.com*, ngày 12 tháng 11 năm 2013.

\[55\] Kyle Kingsbury: “Rắc rối với Dấu thời gian,” *apyr.com*, ngày 12 tháng 10 năm 2013.

\[56\] Leslie Lamport: “Thời gian, Đồng hồ và Thứ tự các Sự kiện trong Hệ thống Phân tán,” *Truyền thông của ACM*, tập 21, số 7, trang 558–565, tháng 7 năm 1978. doi:10.1145/359545.359563 \[57\] Sandeep Kulkarni, Murat Demirbas, Deepak Madeppa, và những người khác: “Đồng hồ vật lý logic và ảnh chụp nhanh nhất quán trong cơ sở dữ liệu phân tán toàn cầu,” Đại học bang New York tại Buffalo, Báo cáo kỹ thuật khoa học và kỹ thuật máy tính 2014-04, tháng 5 năm 2014.

\[58\] Justin Sheehy: “Không có bây giờ: Các vấn đề về tính đồng thời trong hệ thống phân tán,”  *Hàng đợi ACM*, tập 13, số 3, trang 36–41, tháng 3 năm 2015. doi: 10.1145/2733108 \[59\] Murat Demirbas: “Spanner: Cơ sở dữ liệu phân phối toàn cầu của Google,” *muratbuf-falo.blogspot.co.uk*, ngày 4 tháng 7 năm 2013.

\[60\] Dahlia Malkhi và Jean-Philippe Martin: “Kiểm soát đồng thời của Spanner,” *Tin* *tức ACM SIGACT*, tập 44, số 3, trang 73–77, tháng 9 năm 2013. doi: 10.1145/2527748.2527767 \[61\] Manuel Bravo, Nuno Diegues, Jingna Zeng, và cộng sự: “Về việc sử dụng đồng hồ để thực thi tính nhất quán trong đám mây,” *Bản tin kỹ thuật dữ liệu của IEEE*, tập 38, số 1, trang 18–31, tháng 3 năm 2015.

\[62\] Spencer Kimball: “Sống không có đồng hồ nguyên tử,” *cockroachlabs.com*, ngày 17 tháng 2 năm 2016.

\[63\] Cary G. Gray và David R. Cheriton: “Cho thuê: Một cơ chế chịu lỗi hiệu quả để đảm bảo tính nhất quán của bộ đệm tệp phân tán,” tại *Hội nghị chuyên đề ACM lần* *thứ 12 về Nguyên tắc hệ điều hành* (SOSP), tháng 12 năm 1989. doi:10.1145/74850.74870 \[64\] Todd Lipcon: “Tránh các GC đầy đủ trong Apache HBase với Bộ đệm phân bổ cục bộ MemStore: Phần 1,” *blog.cloudera.com*, ngày 24 tháng 2 năm 2011.

\[65\] Martin Thompson: “Bộ sưu tập rác Java được chưng cất,” *Mechanical-pathy.blogspot.co.uk*, ngày 16 tháng 7 năm 2013.

\[66\] Alexey Ragozin: “Làm thế nào để tạm dừng GC Java? Sống sót qua đống 16GiB và lớn hơn,” *java.dzone.com*, ngày 28 tháng 6 năm 2011.

\[67\] Christopher Clark, Keir Fraser, Steven Hand, và những người khác: “Di chuyển trực tiếp các máy ảo,” tại *Hội nghị chuyên đề USENIX lần thứ 2 về Hội nghị chuyên* *đề về Thiết kế và triển khai hệ thống nối mạng* (NSDI), tháng 5 năm 2005.

\[68\] Mike Shaver: “fsyncers và Curveballs,” *shaver.off.net*, ngày 25 tháng 5 năm 2008.

\[69\] Zhenyun Zhuang và Cường Tran: “Loại bỏ các lần tạm dừng GC JVM lớn do lưu lượng truy cập IO nền gây ra,” *engineering.linkedin.com*, ngày 10 tháng 2 năm 2016.

\[70\] David Terei và Amit Levy: “Blade: Công cụ thu gom rác của trung tâm dữ liệu,” arXiv: 1504.02578, ngày 13 tháng 4 năm 2015.

\[71\] Martin Maas, Tim Harris, Krste Asanović và John Kubiatowicz: “Ngày rác: Điều phối việc thu gom rác trong các hệ thống phân tán,” tại *Hội thảo USENIX lần* *thứ 15 về các chủ đề nóng trong hệ điều hành* (HotOS), tháng 5 năm 2015.

\[72\] “Độ trễ thấp có thể dự đoán được,” Cinnober Financial Technology AB, *cinnober.com*, ngày 24 tháng 11 năm 2013.

\[73\] Marttrong Fowler: “Kiến trúc LMAX,” *martinfowler.com*, ngày 12 tháng 7, 2011.

\[74\] Flavio P. Junqueira và Benjamin Reed: *ZooKeeper: Điều phối quy trình phân* *tán*. O'Reilly Media, 2013. ISBN: 978-1-449-36130-3 \[75\] Enis Söztutar: “HBase và HDFS: Tìm hiểu cách sử dụng hệ thống tệp trong HBase,” tại *HBaseCon*, tháng 6 năm 2013.

\[76\] Caitie McCaffrey: “Khách hàng là những kẻ ngu ngốc: AKA Halo 4 đã cung cấp dịch vụ như thế nào khi ra mắt và chúng tôi đã tồn tại như thế nào,” *caitiem.com*, ngày 23 tháng 6 năm 2015. \[77\] Leslie Lamport, Robert Shostak và Marshall Pease: “Vấn đề của các vị tướng Byzantine,”  *Giao dịch ACM trên ngôn ngữ lập trình và hệ thống* (TOPLAS), tập 4, số 3, trang 382–401, tháng 7 năm 1982. doi:10.1145/357172.357176 \[78\] Jim N. Gray: “Ghi chú về Hệ điều hành cơ sở dữ liệu,” trong *Hệ điều hành: Một* *khóa học nâng cao*, Ghi chú bài giảng về Khoa học máy tính, tập 60, do R. Bayer, R. M. Graham và G. Seegmüller biên tập, trang 393–481, Springer-Verlag, 1978. ISBN: 978-3-540-08755-7 \[79\] Brian Palmer: “Đế chế Byzantine phức tạp đến mức nào?” *slate.com*, ngày 20 tháng 10 năm 2011.

\[80\] Leslie Lamport: “My Writings,” *research.microsoft.com*, ngày 16 tháng 12 năm 2014. Bạn có thể tìm thấy trang này bằng cách tìm kiếm trên web chuỗi 23 ký tự thu được bằng cách xóa dấu gạch nối khỏi chuỗi `allla-mport-spubso-ntheweb`.

\[81\] John Rushby: “Kiến trúc xe buýt cho các hệ thống nhúng quan trọng về an toàn,” tại *Hội thảo quốc tế lần thứ nhất về phần mềm nhúng* (EMSOFT), tháng 10 năm 2001. \[82\] Jake Edge: “ELC: Bài học rút ra từ SpaceX,” *lwn.net*, ngày 6 tháng 3 năm 2013.

\[83\] Andrew Miller và Joseph J. LaViola, Jr.: “Sự đồng thuận Byzantine ẩn danh từ các câu đố có độ khó vừa phải: Mô hình cho Bitcoin,” Đại học Central Florida, Báo cáo kỹ thuật CS-TR-14-01, tháng 4 năm 2014.

\[84\] James Mickens: “Khoảnh khắc buồn nhất,” *USENIX ;login: logout*, tháng 5 năm 2013.

\[85\] Evan Gilman: “Việc phát hiện ra gói chất độc của Apache ZooKeeper,” *pagerd-uty.com*, ngày 7 tháng 5 năm 2015.

\[86\] Jonathan Stone và Craig Partridge: “Khi CRC và TCP Checksum không đồng ý,” tại *Hội nghị ACM về Ứng dụng, Công nghệ, Kiến trúc và Giao thức cho Truyền* *thông Máy tính* (SIGCOMM), tháng 8 năm 2000. doi: 10.1145/347059.347561

\[87\] Evan Jones: “Làm thế nào mà cả Tổng kiểm tra TCP và Ethernet đều thất bại,” *evanjones.ca*, ngày 5 tháng 10 năm 2015.

\[88\] Cynthia Dwork, Nancy Lynch, và Larry Stockmeyer: “Sự đồng thuận trong sự hiện diện của đồng bộ từng phần,”  *Tạp chí của ACM*, tập 35, số 2, trang 288–323, tháng 4 năm 1988. doi:10.1145/42282.42283 \[89\] Peter Bailis và Ali Ghodsi: “Sự nhất quán cuối cùng ngày nay: Hạn chế, mở rộng và xa hơn,”  *Hàng đợi ACM*, tập 11, số 3, trang 55-63, tháng 3 năm 2013. doi:10.1145/2460276.2462076 \[90\] Bowen Alpern và Fred B. Schneider: “Xác định sự sống,” *Thư xử lý thông tin*, tập 21, số 4, trang 181–185, tháng 10 năm 1985. doi: 10.1016/0020-0190(85)90056-0

\[91\] Flavio P. Junqueira: “Anh bạn, Siêu dữ liệu của tôi đâu rồi?” *fpj.me*, ngày 28 tháng 5 năm 2015.

\[92\] Scott Sanders: “Báo cáo sự cố ngày 28 tháng 1,” *github.com*, ngày 3 tháng 2,2016.

\[93\] Jay Kreps: “Một vài ghi chú về Kafka và Jepsen,” *blog.empathybox.com*, ngày 25 tháng 9 năm 2013.

\[94\] Thành Đô, Mingzhe Hao, Tanakorn Leesatapornwongsa, và cộng sự: “Limplock: Tìm hiểu tác động của Limpware đối với các hệ thống đám mây mở rộng quy mô,” tại  *Hội nghị chuyên đề ACM lần thứ 4 về điện toán đám mây* (SoCC), tháng 10 năm 2013. doi: 10.1145/2523616.2523627 \[95\] Frank McSherry, Michael Isard và Derek G. Murray: “Khả năng mở rộng! Nhưng với CHI PHÍ bao nhiêu?” tại  *Hội thảo USENIX lần thứ 15 về các chủ đề* *nóng trong hệ điều hành* (HotOS), tháng 5 năm 2015.

![Hình](/img/p342-81.jpg)

