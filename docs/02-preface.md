---
title: "Preface"
---

# Preface

Nếu bạn đã làm việc trong lĩnh vực công nghệ phần mềm trong những năm gần đây, đặc biệt là trong các hệ thống phía máy chủ và hệ thống phụ trợ, có thể bạn đã bị tấn công bởi rất nhiều từ thông dụng liên quan đến lưu trữ và xử lý dữ liệu.  Không có SQL!  Dữ liệu lớn!  Quy mô web! Phân mảnh!  Sự nhất quán cuối cùng!  ACID! Định lý CAP!  Dịch vụ đám mây!  Bản đồGiảm! thời gian thực!

Trong thập kỷ qua, chúng ta đã chứng kiến nhiều bước phát triển thú vị về cơ sở dữ liệu, trong các hệ thống phân tán và trong cách chúng ta xây dựng các ứng dụng trên đó.  Có nhiều động lực khác nhau cho sự phát triển này:

- Các công ty Internet như Google, Yahoo!, Amazon, Facebook, LinkedIn, Microsoft và Twitter đang xử lý khối lượng dữ liệu và lưu lượng truy cập khổng lồ, buộc họ phải tạo ra các công cụ mới cho phép họ xử lý hiệu quả quy mô đó.
- Các doanh nghiệp cần phải linh hoạt, thử nghiệm các giả thuyết với chi phí thấp và phản ứng nhanh với những hiểu biết mới về thị trường bằng cách giữ cho chu kỳ phát triển ngắn và mô hình dữ liệu linh hoạt.
- Phần mềm nguồn mở và miễn phí đã trở nên rất thành công và hiện được ưa thích hơn phần mềm nội bộ thương mại hoặc đặt riêng trong nhiều môi trường.
- Tốc độ xung nhịp của CPU hầu như không tăng, nhưng bộ xử lý đa lõi là tiêu chuẩn và mạng ngày càng nhanh hơn. Điều này có nghĩa là tính song song sẽ chỉ tăng lên.
- Ngay cả khi bạn làm việc trong một nhóm nhỏ, giờ đây bạn có thể xây dựng các hệ thống được phân phối trên nhiều máy và thậm chí nhiều khu vực địa lý nhờ cơ sở hạ tầng dưới dạng dịch vụ (IaaS) chẳng hạn như Amazon Web Services.
- Nhiều dịch vụ hiện nay được kỳ vọng sẽ có tính sẵn sàng cao; thời gian ngừng hoạt động kéo dài do mất điện hoặc bảo trì ngày càng trở nên không thể chấp nhận được. *Các ứng dụng sử dụng nhiều dữ liệu* đang vượt qua ranh giới của những gì có thể bằng cách tận dụng những phát triển công nghệ này. Chúng tôi gọi ứng dụng là *sử dụng nhiều dữ liệu* nếu dữ liệu là thách thức chính của nó—số lượng dữ liệu, độ phức tạp của dữ liệu hoặc tốc độ

**Preface** **|** **xiii** mà nó đang thay đổi—ngược lại với  *tính toán chuyên sâu*, trong đó chu trình CPU là nút thắt cổ chai.

Các công cụ và công nghệ giúp các ứng dụng sử dụng nhiều dữ liệu lưu trữ và xử lý dữ liệu đã nhanh chóng thích ứng với những thay đổi này.  Các loại hệ thống cơ sở dữ liệu mới (“NoSQL”) đang nhận được nhiều sự chú ý, nhưng hàng đợi tin nhắn, bộ đệm, chỉ mục tìm kiếm, khung xử lý hàng loạt và luồng cũng như các công nghệ liên quan cũng rất quan trọng. Nhiều ứng dụng sử dụng một số kết hợp trong số này.

Những từ thông dụng lấp đầy không gian này là dấu hiệu của sự nhiệt tình đối với những khả năng mới, đó là một điều tuyệt vời. Tuy nhiên, với tư cách là kỹ sư và kiến trúc sư phần mềm, chúng ta cũng cần có sự hiểu biết chính xác và chính xác về mặt kỹ thuật về các công nghệ khác nhau cũng như sự đánh đổi của chúng nếu chúng ta muốn xây dựng các ứng dụng tốt.  Để hiểu được điều đó, chúng ta phải đào sâu hơn những từ thông dụng. May mắn thay, đằng sau những thay đổi nhanh chóng của công nghệ, có những nguyên tắc lâu dài vẫn đúng, bất kể bạn đang sử dụng phiên bản nào của một công cụ cụ thể. Nếu bạn hiểu những nguyên tắc đó, bạn sẽ có thể biết được mỗi công cụ phù hợp ở đâu, cách sử dụng hiệu quả và cách tránh những cạm bẫy của nó. Đó là nơi cuốn sách này xuất hiện. Mục tiêu của cuốn sách này là giúp bạn điều hướng bối cảnh đa dạng và thay đổi nhanh chóng của các công nghệ xử lý và lưu trữ dữ liệu.  Cuốn sách này không phải là hướng dẫn sử dụng một công cụ cụ thể, cũng không phải là cuốn sách giáo khoa chứa đầy lý thuyết khô khan. Thay vào đó, chúng ta sẽ xem xét các ví dụ về hệ thống dữ liệu thành công: các công nghệ tạo thành nền tảng của nhiều ứng dụng phổ biến và phải đáp ứng các yêu cầu về khả năng mở rộng, hiệu suất và độ tin cậy trong sản xuất hàng ngày. Chúng ta sẽ đi sâu vào bên trong các hệ thống đó, phân tích các thuật toán chính của chúng, thảo luận về các nguyên tắc của chúng và những đánh đổi mà chúng phải thực hiện. Trong hành trình này, chúng ta sẽ cố gắng tìm ra những cách hữu ích để *suy nghĩ về* hệ thống dữ liệu—không chỉ *cách thức* chúng hoạt động mà còn *tại sao* chúng hoạt động theo cách đó và những câu hỏi chúng ta cần đặt ra. Sau khi đọc cuốn sách này, bạn sẽ ở vị trí thuận lợi để quyết định loại công nghệ nào phù hợp cho mục đích nào và hiểu cách kết hợp các công cụ để tạo thành nền tảng của một kiến trúc ứng dụng tốt.  Bạn sẽ chưa sẵn sàng xây dựng công cụ lưu trữ cơ sở dữ liệu của riêng mình từ đầu, nhưng may mắn thay, điều đó hiếm khi cần thiết.  Tuy nhiên, bạn sẽ phát triển trực giác tốt về những gì hệ thống của bạn đang thực hiện để bạn có thể suy luận về hành vi của chúng, đưa ra quyết định thiết kế đúng đắn và theo dõi bất kỳ vấn đề nào có thể phát sinh.

## Ai nên đọc cuốn sách này?

Nếu bạn phát triển các ứng dụng có một số loại máy chủ/phụ trợ để lưu trữ hoặc xử lý dữ liệu và các ứng dụng của bạn sử dụng internet (ví dụ: ứng dụng web, ứng dụng di động hoặc cảm biến được kết nối internet), thì cuốn sách này là dành cho bạn.

**xiv** **|** **Preface**

Cuốn sách này dành cho các kỹ sư phần mềm, kiến trúc sư phần mềm và nhà quản lý kỹ thuật yêu thích viết mã. Nó đặc biệt phù hợp nếu bạn cần đưa ra quyết định về kiến trúc của hệ thống mà bạn đang làm việc—ví dụ: nếu bạn cần chọn các công cụ để giải quyết một vấn đề nhất định và tìm ra cách tốt nhất để áp dụng chúng.  Nhưng ngay cả khi bạn không có lựa chọn nào về các công cụ của mình, cuốn sách này sẽ giúp bạn hiểu rõ hơn về điểm mạnh và điểm yếu của chúng.

Bạn phải có một số kinh nghiệm xây dựng các ứng dụng hoặc dịch vụ mạng dựa trên web và bạn nên làm quen với cơ sở dữ liệu quan hệ và SQL.  Bất kỳ cơ sở dữ liệu phi quan hệ nào và các công cụ liên quan đến dữ liệu khác mà bạn biết đều là một phần thưởng nhưng không bắt buộc.  Hiểu biết chung về các giao thức mạng phổ biến như TCP và HTTP rất hữu ích. Lựa chọn ngôn ngữ lập trình hoặc framework lập trình của bạn không tạo nên sự khác biệt nào trong cuốn sách này.

Nếu bất kỳ điều nào sau đây đúng với bạn, bạn sẽ thấy cuốn sách này có giá trị:

- Bạn muốn tìm hiểu cách làm cho hệ thống dữ liệu có thể mở rộng quy mô, chẳng hạn như để hỗ trợ các ứng dụng web hoặc thiết bị di động với hàng triệu người dùng.
- Bạn cần làm cho các ứng dụng có tính khả dụng cao (giảm thiểu thời gian ngừng hoạt động) và hoạt động mạnh mẽ.
- Bạn đang tìm cách làm cho hệ thống dễ bảo trì hơn trong thời gian dài, ngay cả khi chúng phát triển và khi các yêu cầu cũng như công nghệ thay đổi.
- Bạn có bản tính tò mò về cách mọi thứ hoạt động và muốn biết điều gì diễn ra bên trong các trang web và dịch vụ trực tuyến lớn.  Cuốn sách này phân tích nội bộ của các cơ sở dữ liệu và hệ thống xử lý dữ liệu khác nhau và thật thú vị khi khám phá tư duy sáng suốt đã đi vào thiết kế của chúng.

Đôi khi, khi thảo luận về các hệ thống dữ liệu có thể mở rộng, mọi người đưa ra nhận xét kiểu như "Bạn không phải Google hay Amazon. Đừng lo lắng về quy mô và chỉ sử dụng cơ sở dữ liệu quan hệ". Tuyên bố đó đúng: xây dựng theo quy mô mà bạn không cần là lãng phí công sức và có thể khiến bạn rơi vào một thiết kế thiếu linh hoạt. Trong thực tế, nó là một hình thức tối ưu hóa sớm. Tuy nhiên, điều quan trọng là phải chọn công cụ phù hợp cho công việc và mỗi công nghệ khác nhau đều có điểm mạnh và điểm yếu riêng. Như chúng ta sẽ thấy, cơ sở dữ liệu quan hệ rất quan trọng nhưng không phải là quyết định cuối cùng trong việc xử lý dữ liệu.

### Phạm vi của cuốn sách này

Cuốn sách này không cố gắng đưa ra hướng dẫn chi tiết về cách cài đặt hoặc sử dụng các gói phần mềm hoặc API cụ thể vì đã có rất nhiều tài liệu hướng dẫn những việc đó. Thay vào đó, chúng tôi thảo luận về các nguyên tắc và sự cân bằng khác nhau là nền tảng của hệ thống dữ liệu và chúng tôi khám phá các quyết định thiết kế khác nhau được thực hiện bởi các sản phẩm khác nhau.

**Preface** **|** **xv**

Trong các ấn bản sách điện tử, chúng tôi đã bao gồm các liên kết đến toàn văn các tài nguyên trực tuyến. Tất cả các liên kết đã được xác minh tại thời điểm xuất bản, nhưng thật không may, các liên kết có xu hướng bị hỏng thường xuyên do tính chất của web. Nếu bạn gặp một liên kết bị hỏng hoặc nếu bạn đang đọc bản in của cuốn sách này, bạn có thể tra cứu tài liệu tham khảo bằng công cụ tìm kiếm.  Đối với các bài báo học thuật, bạn có thể tìm kiếm tiêu đề trong Google Scholar để tìm các tệp PDF truy cập mở.  Ngoài ra, bạn có thể tìm thấy tất cả các tài liệu tham khảo tại  *https://github.com/ept/ddia-references*, nơi chúng tôi duy trì các liên kết cập nhật. Chúng tôi chủ yếu xem xét *kiến trúc* của hệ thống dữ liệu và cách chúng được tích hợp vào các ứng dụng sử dụng nhiều dữ liệu. Cuốn sách này không có chỗ để đề cập đến việc triển khai, vận hành, bảo mật, quản lý và các lĩnh vực khác—đó là những chủ đề phức tạp và quan trọng, và chúng tôi sẽ không công bằng bằng cách đưa ra những ghi chú hời hợt bên lề trong cuốn sách này. Họ xứng đáng có những cuốn sách của riêng mình. Nhiều công nghệ được mô tả trong cuốn sách này thuộc lĩnh vực từ thông dụng *Dữ* *liệu lớn*. Tuy nhiên, thuật ngữ “Dữ liệu lớn” bị lạm dụng quá mức và không được định nghĩa đầy đủ đến mức nó không hữu ích trong các cuộc thảo luận kỹ thuật nghiêm túc. Cuốn sách này sử dụng các thuật ngữ ít mơ hồ hơn, chẳng hạn như hệ thống một nút so với hệ thống phân tán hoặc hệ thống xử lý trực tuyến/tương tác so với ngoại tuyến/hàng loạt. Cuốn sách này thiên về phần mềm nguồn mở và miễn phí (FOSS), bởi vì đọc, sửa đổi và thực thi mã nguồn là một cách tuyệt vời để hiểu chi tiết cách thức hoạt động của một thứ gì đó.  Nền tảng mở cũng làm giảm nguy cơ khóa nhà cung cấp.  Tuy nhiên, khi thích hợp, chúng tôi cũng thảo luận về phần mềm độc quyền (phần mềm nguồn đóng, phần mềm dưới dạng dịch vụ hoặc phần mềm nội bộ của công ty chỉ được mô tả trong tài liệu nhưng không được phát hành công khai).

### Nội dung cuốn sách này

Cuốn sách này được sắp xếp thành ba phần:

1. Trong Phần I, chúng ta thảo luận về các ý tưởng cơ bản làm nền tảng cho việc thiết kế các ứng dụng sử dụng nhiều dữ liệu.  Chúng ta bắt đầu ở Chương 1 bằng cách thảo luận về những gì chúng ta thực sự đang cố gắng đạt được: độ tin cậy, khả năng mở rộng và khả năng bảo trì;  chúng ta cần nghĩ về chúng như thế nào; và làm thế nào chúng ta có thể đạt được chúng. Trong Chương 2, chúng tôi so sánh một số mô hình dữ liệu và ngôn ngữ truy vấn khác nhau và xem chúng phù hợp như thế nào với các tình huống khác nhau. Trong Chương 3, chúng ta nói về công cụ lưu trữ: cách cơ sở dữ liệu sắp xếp dữ liệu trên đĩa để chúng ta có thể tìm lại nó một cách hiệu quả.  Chương 4 chuyển sang các định dạng mã hóa dữ liệu (tuần tự hóa) và sự phát triển của các lược đồ theo thời gian.
2. Trong Phần II, chúng ta chuyển từ dữ liệu được lưu trữ trên một máy sang dữ liệu được phân phối trên nhiều máy. Điều này thường cần thiết cho khả năng mở rộng nhưng cũng mang lại nhiều thách thức riêng. Đầu tiên chúng ta thảo luận về việc sao chép (Chương 5), phân vùng/phân chia (Chương 6) và giao dịch (Chương 7). Sau đó chúng tôi đi vào

**xvi** **|** **Preface** chi tiết hơn về các vấn đề với hệ thống phân tán (Chương 8) và ý nghĩa của việc đạt được sự nhất quán và đồng thuận trong hệ thống phân tán (Chương 9).

3. Trong Phần III, chúng ta thảo luận về các hệ thống lấy một số bộ dữ liệu từ các bộ dữ liệu khác. Dữ liệu phái sinh thường xảy ra trong các hệ thống không đồng nhất: khi không có một cơ sở dữ liệu nào có thể làm tốt mọi thứ, các ứng dụng cần tích hợp nhiều cơ sở dữ liệu, bộ đệm, chỉ mục khác nhau, v.v.  Trong Chương 10, chúng ta bắt đầu với cách tiếp cận xử lý hàng loạt dữ liệu dẫn xuất và xây dựng dựa trên đó bằng cách xử lý luồng trong Chương 11. Cuối cùng, trong Chương 12, chúng ta kết hợp mọi thứ lại với nhau và thảo luận về các phương pháp xây dựng các ứng dụng đáng tin cậy, có thể mở rộng và bảo trì trong tương lai.

## Tài liệu tham khảo và đọc thêm

Hầu hết những gì chúng ta thảo luận trong cuốn sách này đã được đề cập ở đâu đó dưới hình thức này hay hình thức khác—trong các bài thuyết trình hội nghị, tài liệu nghiên cứu, bài đăng trên blog, mã, trình theo dõi lỗi, danh sách gửi thư và văn hóa dân gian về kỹ thuật.  Cuốn sách này tóm tắt những ý tưởng quan trọng nhất từ nhiều nguồn khác nhau và bao gồm những gợi ý về tài liệu gốc xuyên suốt văn bản. Các tài liệu tham khảo ở cuối mỗi chương là một nguồn tài nguyên tuyệt vời nếu bạn muốn khám phá một lĩnh vực chuyên sâu hơn và hầu hết chúng đều có sẵn miễn phí trên mạng.

## O'Reilly Safari

*Safari* (trước đây là Safari Books Online) là nền tảng tham khảo và đào tạo dựa trên tư cách thành viên dành cho doanh nghiệp, chính phủ, nhà giáo dục và cá nhân.

Các thành viên có quyền truy cập vào hàng nghìn cuốn sách, video đào tạo, Lộ trình học tập, hướng dẫn tương tác và danh sách phát tuyển chọn từ hơn 250 nhà xuất bản, bao gồm O'Reilly Media, Harvard Business Review, Prentice Hall Professional, Addison-Wesley Professional, Microsoft Press, Sams, Que, Peachpit Press, Adobe, Focal Press, Cisco Press, John Wiley & Sons, Syngress, Morgan Kaufmann, IBM Redbooks, Packt, Adobe Press, FT Press, Apress, Manning, New Riders, McGraw-Hill, Jones & Bartlett, và Course Technology, cùng những người khác.

Để biết thêm thông tin, vui lòng truy cập *http://oreilly.com/safari*.

**Preface** **|** **xvii**

### Cách liên hệ với chúng tôi

Vui lòng giải quyết các nhận xét và câu hỏi liên quan đến cuốn sách này tới nhà xuất bản:

O'Reilly Media, Inc. 1005 Gravenstein Xa Lộ Phía Bắc Sebastopol, CA 95472 800-998-9938 (ở Hoa Kỳ hoặc Canada) 707-829-0515 (quốc tế hoặc địa phương) 707-829-0104 (fax)

Chúng tôi có một trang web dành cho cuốn sách này, nơi chúng tôi liệt kê các lỗi sai, ví dụ và bất kỳ thông tin bổ sung nào. Bạn có thể truy cập trang này tại *http://bit.ly/designing-data-tens-apps*.

Để nhận xét hoặc đặt câu hỏi kỹ thuật về cuốn sách này, hãy gửi email đến *bookques-tions@oreilly.com*.

Để biết thêm thông tin về sách, khóa học, hội nghị và tin tức của chúng tôi, hãy xem trang web của chúng tôi tại *http://www.oreilly.com*.

Tìm chúng tôi trên Facebook: *http://facebook.com/oreilly*

Theo dõi chúng tôi trên Twitter: *http://twitter.com/oreillymedia*

Xem chúng tôi trên YouTube: *http://www.youtube.com/oreillymedia*

## Lời cảm ơn

Cuốn sách này là sự tổng hợp và hệ thống hóa một số lượng lớn ý tưởng và kiến thức của người khác, kết hợp kinh nghiệm từ cả nghiên cứu hàn lâm và thực tiễn công nghiệp. Trong lĩnh vực điện toán, chúng ta có xu hướng bị thu hút bởi những thứ mới mẻ và hào nhoáng, nhưng tôi nghĩ chúng ta có rất nhiều điều để học hỏi từ những điều đã được thực hiện trước đây.  Cuốn sách này có hơn 800 tài liệu tham khảo cho các bài báo, bài đăng trên blog, bài nói chuyện, tài liệu, v.v. và chúng là nguồn tài nguyên học tập vô giá đối với tôi. Tôi rất biết ơn các tác giả của tài liệu này vì đã chia sẻ kiến thức của họ. Tôi cũng đã học được rất nhiều điều từ những cuộc trò chuyện cá nhân, nhờ có rất nhiều người đã dành thời gian trao đổi ý kiến hoặc kiên nhẫn giải thích mọi việc cho tôi. Đặc biệt, tôi xin cảm ơn Joe Adler, Ross Anderson, Peter Bailis, Márton Balassi, Alastair Beresford, Mark Callaghan, Mat Clayton, Patrick Collison, Sean Cribbs, Shirshanka Das, Niklas Ekström, Stephan Ewen, Alan Fekete, Gyula Fóra, Camille Fournier, Andres Freund, John Garbutt, Seth Gilbert, Tom Haggett, Pat Hel-land, Joe Hellerstein, Jakob Homan, Heidi Howard, John Hugg, Julian Hyde, Conrad Irwin, Evan Jones, Flavio Junqueira, Jessica Kerr, Kyle Kingsbury, Jay Kreps, Carl Lerche, Nicolas Liochon, Steve Loughran, Lee Mallabone, Nathan Marz, Caitie

**xviii** **|** **Preface**

McCaffrey, Josie McLellan, Christopher Meiklejohn, Ian Meyers, Neha Narkhede, Neha Narula, Cathy O'Neil, Onora O'Neill, Ludovic Orban, Zoran Perkov, Julia Powles, Chris Riccomini, Henry Robinson, David Rosenthal, Jennifer Rullmann, Matthew Sackman, Martin Scholl, Amit Sela, Gwen Shapira, Greg Spurrier, Sam Stokes, Ben Stopford, Tom Stuart, Diana Vasile, Rahul Vohra, Pete Warden và Brett Wooldridge.

Nhiều người khác đã đóng góp rất nhiều cho việc viết cuốn sách này bằng cách xem xét các bản thảo và đưa ra phản hồi. Vì những đóng góp này, tôi đặc biệt mang ơn Raul Agepati, Tyler Akidau, Mattias Andersson, Sasha Baranov, Veena Basavaraj, David Beyer, Jim Brikman, Paul Carey, Raul Castro Fernandez, Joseph Chow, Derek Elkins, Sam Elliott, Alexander Gallego, Mark Grover, Stu Halloway, Heidi Howard, Nicola Kleppmann, Stefan Kruppa, Bjorn Madsen, Sander Mak, Stefan Podkowinski, Phil Potter, Hamid Ramazani, Sam Stokes và Ben Summers.  Tất nhiên, tôi chịu mọi trách nhiệm về những sai sót còn sót lại hoặc những ý kiến không hay trong cuốn sách này. Vì đã giúp cuốn sách này trở thành hiện thực và vì sự kiên nhẫn của họ với cách viết chậm và những yêu cầu bất thường của tôi, tôi biết ơn các biên tập viên Marie Beaugureau, Mike Loukides, Ann Spencer và tất cả nhóm ở O'Reilly. Vì đã giúp tìm ra những từ thích hợp, tôi cảm ơn Rachel Head. Vì đã cho tôi thời gian và sự tự do để viết bất chấp những cam kết công việc khác, tôi cảm ơn Alastair Beresford, Susan Goodhue, Neha Narkhede và Kevin Scott. Xin gửi lời cảm ơn đặc biệt đến Shabbir Diwan và Edie Freedman, những người đã hết sức cẩn thận minh họa các bản đồ đi kèm các chương. Thật tuyệt vời khi họ đã thực hiện ý tưởng độc đáo về tạo bản đồ và làm cho chúng trở nên đẹp đẽ và hấp dẫn.

Cuối cùng, tình yêu của tôi xin gửi đến gia đình và bạn bè, những người mà nếu không có họ tôi sẽ không thể vượt qua quá trình viết văn kéo dài gần 4 năm này. Bạn là người giỏi nhất.

**Preface** **|** **xix**

