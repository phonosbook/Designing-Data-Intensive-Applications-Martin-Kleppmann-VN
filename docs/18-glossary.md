---
title: "Glossary"
---

# Glossary

Xin lưu ý rằng các định nghĩa trong bảng chú giải thuật ngữ này rất ngắn gọn và đơn giản, nhằm mục đích truyền đạt ý tưởng cốt lõi nhưng không truyền tải hết sự tinh tế của một thuật ngữ.  Để biết thêm chi tiết, vui lòng theo dõi các tài liệu tham khảo trong văn bản chính.

**không đồng bộ**

chấp nhận nó. Còn được gọi là *điều khiển* *luồng*. Xem “Hệ thống nhắn tin” trên trang 441.

Không chờ đợi điều gì đó hoàn thành (ví dụ: gửi dữ liệu qua mạng đến một nút khác) và không đưa ra bất kỳ giả định nào về thời gian sẽ mất. Xem “Sao chép đồng bộ so với không đồng bộ” trên trang 153, “Mạng đồng bộ so với không đồng bộ” trên trang 284 và “Mô hình hệ thống và thực tế” trên trang 306.

**quy trình hàng loạt** Một phép tính lấy một số tập dữ liệu cố định (và thường lớn) làm đầu vào và tạo ra một số dữ liệu khác làm đầu ra mà không sửa đổi đầu vào. Xem Chương 10.

**có giới hạn** Có một số giới hạn hoặc kích thước trên đã biết. Ví dụ: được sử dụng trong bối cảnh độ trễ mạng (xem “Hết thời gian chờ và độ trễ không giới hạn” trên trang 281) và các bộ dữ liệu (xem phần giới thiệu về Chương 11).

**nguyên tử**

1. Trong bối cảnh các hoạt động đồng thời: mô tả một hoạt động dường như có hiệu lực tại một thời điểm duy nhất, do đó một quá trình đồng thời khác không bao giờ có thể gặp phải hoạt động ở trạng thái “hoàn thành một nửa”. Xem thêm *cách ly*.

**Lỗi Byzantine** Một nút hoạt động không đúng theo một cách tùy ý nào đó, ví dụ bằng cách gửi các tin nhắn mâu thuẫn hoặc độc hại đến các nút khác.  Xem “Lỗi Byzantine” ở trang 304.

2. Trong bối cảnh giao dịch: nhóm lại một tập hợp các bản ghi phải được cam kết hoặc tất cả phải được khôi phục, ngay cả khi xảy ra lỗi. Xem “Tính nguyên tử” trên trang 223 và “Cam kết nguyên tử và cam kết hai pha (2PC)” trên trang 354.

### cache

Một thành phần ghi nhớ dữ liệu được sử dụng gần đây để tăng tốc độ đọc dữ liệu tương tự trong tương lai. Nó thường không hoàn chỉnh: do đó, nếu một số dữ liệu bị thiếu trong bộ đệm, nó phải được tìm nạp từ một số bộ lưu trữ dữ liệu cơ bản, chậm hơn

**áp lực ngược** Buộc người gửi một số dữ liệu bị chậm lại vì người nhận không thể giữ được

**Glossary** **|** **553**

### CAP theorem

hệ thống có bản sao hoàn chỉnh của dữ liệu.

chế độ xem ized.  Xem “Thao tác một đối tượng và đa đối tượng” trên trang 228 và “Lấy ra một số chế độ xem từ cùng một nhật ký sự kiện” trên trang 461.

**Định lý CAP** Một kết quả lý thuyết bị hiểu lầm rộng rãi và không hữu ích trong thực tế.  Xem “Định lý CAP” ở trang 336.

**dữ liệu phái sinh** Tập dữ liệu được tạo từ một số dữ liệu khác thông qua quy trình lặp lại mà bạn có thể chạy lại nếu cần. Thông thường, dữ liệu dẫn xuất là cần thiết để tăng tốc một loại truy cập đọc dữ liệu cụ thể. Chỉ mục, bộ đệm và chế độ xem cụ thể hóa là ví dụ về dữ liệu dẫn xuất.  Xem phần giới thiệu Phần III.

**nhân quả** Sự phụ thuộc giữa các sự kiện phát sinh khi một sự việc “xảy ra trước” một sự việc khác trong hệ thống. Ví dụ: một sự kiện sau đó nhằm đáp lại một sự kiện trước đó hoặc được xây dựng dựa trên một sự kiện trước đó hoặc nên được hiểu dưới góc độ của một sự kiện trước đó.  Xem “Mối quan hệ “xảy ra trước” và sự tương tranh” ở trang 186 và “Thứ tự và quan hệ nhân quả” ở trang 339.

**có tính quyết định** Mô tả một hàm luôn tạo ra cùng một đầu ra nếu bạn cung cấp cho nó cùng một đầu vào. Điều này có nghĩa là nó không thể phụ thuộc vào các số ngẫu nhiên, thời gian trong ngày, giao tiếp mạng hoặc những thứ không thể đoán trước khác.

**sự đồng thuận** Một vấn đề cơ bản trong điện toán phân tán, liên quan đến việc làm cho một số nút nhất trí về một điều gì đó (ví dụ: nút nào sẽ là nút dẫn đầu cho một cụm cơ sở dữ liệu).  Vấn đề khó hơn nhiều so với cái nhìn đầu tiên.  Xem “Đồng thuận về khả năng chịu lỗi” ở trang 364.

**được phân phối** Chạy trên một số nút được kết nối bởi một mạng. Đặc trưng bởi *lỗi một phần*: một số bộ phận của hệ thống có thể bị hỏng trong khi các bộ phận khác vẫn hoạt động và phần mềm thường không thể biết chính xác bộ phận nào bị hỏng.  Xem “Lỗi và lỗi một phần” trên trang 274.

### kho dữ liệu

Cơ sở dữ liệu trong đó dữ liệu từ một số hệ thống OLTP khác nhau đã được kết hợp và chuẩn bị để sử dụng cho mục đích phân tích.  Xem “Kho dữ liệu” trên trang 91.

### bền

Lưu trữ dữ liệu theo cách mà bạn tin rằng nó sẽ không bị mất, ngay cả khi xảy ra nhiều lỗi khác nhau. Xem “Độ bền” trên trang 226. **ETL**

### tuyên bố

Mô tả những đặc tính mà một thứ gì đó cần phải có nhưng không mô tả các bước chính xác để đạt được nó. Trong ngữ cảnh truy vấn, trình tối ưu hóa truy vấn sẽ lấy một truy vấn khai báo và quyết định cách thực thi nó tốt nhất. Xem “Ngôn ngữ truy vấn cho dữ liệu” trên trang 42.

Trích xuất-Chuyển đổi-Tải.  Quá trình trích xuất dữ liệu từ cơ sở dữ liệu nguồn, chuyển đổi dữ liệu thành dạng phù hợp hơn cho các truy vấn phân tích và tải dữ liệu vào kho dữ liệu hoặc hệ thống xử lý hàng loạt. Xem “Kho dữ liệu” trên trang 91.

**không chuẩn hóa** Để đưa vào một số lượng dư thừa hoặc trùng lặp trong tập dữ liệu  *đã chuẩn hóa*, thường ở dạng *bộ đệm* hoặc *chỉ mục*, nhằm tăng tốc độ đọc.  Giá trị không chuẩn hóa là một loại kết quả truy vấn được tính toán trước, tương tự như dữ liệu

### failover

Trong các hệ thống có một người lãnh đạo duy nhất, chuyển đổi dự phòng là quá trình chuyển vai trò lãnh đạo từ nút này sang nút khác.  Xem “Xử lý sự cố ngừng hoạt động của nút” trên trang 156.

**554** **|** **Glossary**

### locality

**có khả năng chịu lỗi**

**chỉ mục** Có thể tự động khôi phục nếu có sự cố xảy ra (ví dụ: nếu máy gặp sự cố hoặc liên kết mạng không thành công). Xem “Độ tin cậy” trên trang 6.

Cấu trúc dữ liệu cho phép bạn tìm kiếm hiệu quả tất cả các bản ghi có giá trị cụ thể trong một trường cụ thể.  Xem “Cấu trúc dữ liệu hỗ trợ cơ sở dữ liệu của bạn” ở trang 70.

**điều khiển luồng**

### cách ly

Xem phần *áp lực ngược*.

Trong bối cảnh các giao dịch, mô tả mức độ mà các giao dịch thực hiện đồng thời có thể ảnh hưởng lẫn nhau. Sự cách ly  *Có* *thể tuần tự hóa* cung cấp sự đảm bảo mạnh nhất nhưng mức độ cách ly yếu hơn cũng được sử dụng.  Xem “Cách ly” ở trang 225.

### follower

Một bản sao không trực tiếp chấp nhận bất kỳ thao tác ghi nào từ khách hàng mà chỉ xử lý các thay đổi dữ liệu mà nó nhận được từ người dẫn đầu. Còn được gọi là *phụ*,  *phụ*,  *bản sao đọc* hoặc  *chế độ chờ* *nóng*.  Xem “Người lãnh đạo và người theo sau” ở trang 152.

### join

**tìm kiếm toàn văn**

Để tập hợp các hồ sơ có điểm chung. Được sử dụng phổ biến nhất trong trường hợp một bản ghi có tham chiếu đến bản ghi khác (khóa ngoại, tham chiếu tài liệu, cạnh trong biểu đồ) và truy vấn cần lấy bản ghi mà tham chiếu trỏ đến.  Xem “Mối quan hệ nhiều-một và nhiều-nhiều” trên trang 33 và “Giảm bớt các liên kết và nhóm bên” trên trang 403.

Tìm kiếm văn bản bằng các từ khóa tùy ý, thường có các tính năng bổ sung như kết hợp các từ hoặc từ đồng nghĩa có cách đánh vần tương tự. Chỉ mục toàn văn là một loại *chỉ mục phụ* hỗ trợ các truy vấn như vậy. Xem “Tìm kiếm toàn văn và chỉ mục mờ” ở trang 88.

**đồ thị** Cấu trúc dữ liệu bao gồm  *đỉnh* (những thứ mà bạn có thể tham khảo, còn được gọi là  *nút* hoặc  *thực thể*) và  *cạnh* (kết nối từ đỉnh này đến đỉnh khác, còn được gọi là  *mối quan hệ* hoặc  *cung*).  Xem “Mô hình dữ liệu giống đồ thị” trên trang 49. **băm**

**lãnh đạo** Khi dữ liệu hoặc dịch vụ được sao chép qua nhiều nút, nút dẫn đầu là bản sao được chỉ định và được phép thực hiện các thay đổi. Người lãnh đạo có thể được bầu thông qua một số giao thức hoặc được người quản trị lựa chọn theo cách thủ công.  Còn được gọi là  *chính* hoặc *chính*. Xem “Người lãnh đạo và người theo sau” ở trang 152. **linearizable**

Một hàm biến đầu vào thành một số trông ngẫu nhiên. Cùng một đầu vào luôn trả về cùng một số như đầu ra. Hai đầu vào khác nhau rất có thể có hai số khác nhau làm đầu ra, mặc dù có thể hai đầu vào khác nhau tạo ra cùng một đầu ra (điều này được gọi là  *xung đột*).  Xem “Phân vùng theo hàm băm của khóa” trên trang 203.

Hành xử như thể chỉ có một bản sao dữ liệu duy nhất trong hệ thống được cập nhật bởi các hoạt động nguyên tử.  Xem “Khả năng tuyến tính hóa” ở trang 324.

### locality

### bất lực

Tối ưu hóa hiệu suất: đặt một số dữ liệu vào cùng một nơi nếu chúng thường xuyên cần đến cùng một lúc. Xem “Vị trí dữ liệu cho truy vấn” trên trang 41.

Mô tả một thao tác có thể được thử lại một cách an toàn; nếu nó được thực thi nhiều lần, nó có tác dụng tương tự như khi nó chỉ được thực thi một lần.  Xem phần “Idempotence” ở trang 478.

**Glossary** **|** **555**

### lock

hồ sơ.  Xem “Xử lý giao dịch hoặc phân tích?” ở trang 90.

**khóa** Một cơ chế để đảm bảo rằng chỉ một luồng, nút hoặc giao dịch có thể truy cập vào thứ gì đó và bất kỳ ai khác muốn truy cập vào thứ tương tự phải đợi cho đến khi khóa được giải phóng.  Xem “Khóa hai pha (2PL)” trên trang 257 và “Dây dẫn và khóa” trên trang 301.

**OLTP** Xử lý giao dịch trực tuyến.  Mẫu truy cập được đặc trưng bởi các truy vấn nhanh đọc hoặc ghi một số lượng nhỏ bản ghi, thường được lập chỉ mục theo khóa.  Xem “Xử lý giao dịch hoặc phân tích?” ở trang 90. **phân vùng**

### log

Một tệp chỉ nối thêm để lưu trữ dữ liệu.   *nhật* *ký ghi trước* được sử dụng để giúp công cụ lưu trữ có khả năng phục hồi trước các sự cố (xem “Làm cho cây B trở nên đáng tin cậy” trên trang 82), công cụ lưu trữ  *có cấu trúc log* sử dụng nhật ký làm định dạng lưu trữ chính của nó (xem “SSTables và LSM-Tree” trên trang 76), *nhật ký sao chép* được sử dụng để sao chép nội dung ghi từ người dẫn đầu sang người theo dõi (xem “Người lãnh đạo và người theo dõi” trên trang 152) và *nhật ký sự kiện* có thể biểu thị một luồng dữ liệu (xem “Nhật ký được phân vùng” trên trang 446).

Chia một tập dữ liệu hoặc phép tính lớn quá lớn đối với một máy thành các phần nhỏ hơn và trải chúng trên nhiều máy. Còn được gọi là *phân mảnh*. Xem Chương 6.

**phần trăm** Một cách đo lường sự phân bố của các giá trị bằng cách đếm xem có bao nhiêu giá trị ở trên hoặc dưới một ngưỡng nào đó.  Ví dụ: thời gian phản hồi ở phân vị thứ 95 trong một khoảng thời gian nào đó là thời gian *t* sao cho 95% yêu cầu trong khoảng thời gian đó hoàn thành trong thời gian ít hơn  *t* và 5% mất nhiều thời gian hơn  *t*. Xem “Mô tả Hiệu suất” trên trang 13.

**hiện thực hóa** Thực hiện một phép tính một cách háo hức và viết ra kết quả của nó, trái ngược với việc tính toán theo yêu cầu khi được yêu cầu.  Xem “Tập hợp: Khối dữ liệu và Chế độ xem được cụ thể hóa” trên trang 101 và “Cụ thể hóa trạng thái trung gian” trên trang 419. **nút**

**khóa chính** Một giá trị (thường là số hoặc chuỗi) xác định duy nhất một bản ghi. Trong nhiều ứng dụng, khóa chính được hệ thống tạo ra khi một bản ghi được tạo (ví dụ: tuần tự hoặc ngẫu nhiên);  chúng thường không được người dùng đặt. Xem thêm *chỉ số* *phụ*.

Một phiên bản của một số phần mềm chạy trên máy tính, giao tiếp với các nút khác thông qua mạng để hoàn thành một số nhiệm vụ.

**số đại biểu**

**chuẩn hóa**

Số lượng nút tối thiểu cần bỏ phiếu cho một hoạt động trước khi nó có thể được coi là thành công.  Xem “Số đại biểu đọc và viết” ở trang 179.

Được cấu trúc sao cho không có sự dư thừa hoặc trùng lặp.  Trong cơ sở dữ liệu được chuẩn hóa, khi một phần dữ liệu nào đó thay đổi, bạn chỉ cần thay đổi nó ở một nơi, không cần thay đổi nhiều bản sao ở nhiều nơi khác nhau.  Xem “Mối quan hệ Nhiều-Một và Nhiều-Nhiều” ở trang 33.

**tái cân bằng** Để di chuyển dữ liệu hoặc dịch vụ từ nút này sang nút khác nhằm phân bổ tải một cách công bằng.  Xem “Tái cân bằng phân vùng” trên trang 209.

**OLAP** Xử lý phân tích trực tuyến. Mẫu truy cập được đặc trưng bằng cách tổng hợp (ví dụ: số lượng, tổng, trung bình) trên một số lượng lớn

### sao chép

Giữ một bản sao của cùng một dữ liệu trên một số nút (*bản sao*) để nó vẫn được giữ nguyên

**556** **|** **Glossary**

### total order

có thể truy cập được nếu một nút không thể truy cập được. Xem Chương 5.

*nghiêng* trong “Dấu thời gian để đặt hàng sự kiện” ở trang 291.

**lược đồ**

**tách não**

Mô tả cấu trúc của một số dữ liệu, bao gồm các trường và kiểu dữ liệu của nó. Liệu một số dữ liệu có phù hợp với lược đồ hay không có thể được kiểm tra tại nhiều thời điểm khác nhau trong vòng đời của dữ liệu (xem “Tính linh hoạt của lược đồ trong mô hình tài liệu” trên trang 39) và lược đồ có thể thay đổi theo thời gian (xem Chương 4). **chỉ số phụ**

Một tình huống trong đó hai nút đồng thời tin rằng mình là nút dẫn đầu và có thể khiến các đảm bảo của hệ thống bị vi phạm.  Xem “Xử lý tình trạng ngừng hoạt động của nút” trên trang 156 và “Sự thật được xác định bởi đa số” trên trang 300.

**thủ tục lưu trữ** Một cách mã hóa logic của giao dịch sao cho nó có thể được thực thi hoàn toàn trên máy chủ cơ sở dữ liệu mà không cần giao tiếp qua lại với khách hàng trong quá trình giao dịch. Xem “Thực thi nối tiếp thực tế” trên trang 252.

Cấu trúc dữ liệu bổ sung được duy trì cùng với việc lưu trữ dữ liệu chính và cho phép bạn tìm kiếm hiệu quả các bản ghi phù hợp với một loại điều kiện nhất định. Xem “Các cấu trúc lập chỉ mục khác” ở trang 85 và “Chỉ mục phân vùng và phụ” ở trang 206.

**quá trình truyền phát** Một tính toán chạy liên tục sử dụng một luồng sự kiện không bao giờ kết thúc làm đầu vào và lấy một số đầu ra từ nó. Xem Chương 11.

### serializable

Sự đảm bảo rằng nếu một số giao dịch được thực hiện đồng thời, chúng sẽ hoạt động giống như khi chúng thực hiện từng giao dịch một, theo một thứ tự nối tiếp nào đó.  Xem “Khả năng tuần tự hóa” trên trang 251.

### đồng bộ

Ngược lại với *không đồng bộ*.

**hệ thống hồ sơ**

**không chia sẻ gì**

Một hệ thống lưu giữ phiên bản chính, có thẩm quyền của một số dữ liệu, còn được gọi là *nguồn sự thật*. Những thay đổi đầu tiên được viết ở đây và các bộ dữ liệu khác có thể được lấy từ hệ thống hồ sơ. Xem phần giới thiệu Phần III.

Một kiến trúc trong đó các nút độc lập—mỗi nút có CPU, bộ nhớ và đĩa riêng—được kết nối thông qua mạng thông thường, trái ngược với kiến trúc bộ nhớ dùng chung hoặc đĩa dùng chung. Xem phần giới thiệu Phần II.

### timeout

### skew

Một trong những cách đơn giản nhất để phát hiện lỗi là quan sát việc thiếu phản hồi trong một khoảng thời gian. Tuy nhiên, không thể biết liệu thời gian chờ là do sự cố với nút từ xa hay do sự cố trong mạng.  Xem “Hết giờ và độ trễ không giới hạn” trên trang 281.

1. Tải không cân bằng trên các phân vùng, chẳng hạn như một số phân vùng có nhiều yêu cầu hoặc dữ liệu, còn những phân vùng khác thì ít hơn nhiều.  Còn được gọi là *điểm nóng*.  Xem “Khối lượng công việc bị sai lệch và giảm bớt các điểm nóng” trên trang 205 và “Xử lý sai lệch” trên trang 407.
2. Sự bất thường về thời gian khiến các sự kiện xuất hiện theo thứ tự không mong đợi, không theo trình tự. Xem các phần thảo luận về *độ lệch đọc* trong “Cách ly ảnh chụp nhanh và đọc lặp lại” trên trang 237,  *viết* *xiên* trong “Viết nghiêng và Phantoms” trên trang 246 và  *đồng hồ*

**tổng đơn hàng** Một cách so sánh mọi thứ (ví dụ: dấu thời gian) cho phép bạn luôn nói cái nào trong hai cái lớn hơn và cái nào nhỏ hơn. Một thứ tự trong đó

**Glossary** **|** **557**

### transaction

một số thứ không thể so sánh được (bạn không thể nói cái nào lớn hơn hay nhỏ hơn) được gọi là  *một phần trật tự*.  Xem “Trật tự nhân quả không phải là một trật tự tổng thể” ở trang 341. **giao dịch**

giao dịch.  Xem “Cam kết nguyên tử và Cam kết hai pha (2PC)” trên trang 354.

### khóa hai pha (2PL)

Một thuật toán để đạt được sự cô lập có thể tuần tự hóa, hoạt động bằng cách một giao dịch lấy khóa trên tất cả dữ liệu mà nó đọc hoặc ghi và giữ khóa cho đến khi kết thúc giao dịch. Xem “Khóa hai pha (2PL)” trên trang 257.

Nhóm các lần đọc và ghi lại với nhau thành một đơn vị logic để đơn giản hóa việc xử lý lỗi và các vấn đề tương tranh. Xem Chương 7.

**Cam kết hai giai đoạn (2PC)**

**không giới hạn** Một thuật toán để đảm bảo rằng một số nút cơ sở dữ liệu đều cam kết hoặc tất cả đều hủy bỏ một

Không có bất kỳ giới hạn hoặc kích thước trên nào được biết đến. Ngược lại với *giới* *hạn*.

**558** **|** **Glossary**

