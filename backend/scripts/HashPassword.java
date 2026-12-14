import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * 관리자 비밀번호 → BCrypt 해시 (scripts/hash-password.sh가 부름, T15-2).
 * 비밀번호는 실행 인자가 아니라 표준 입력 첫 줄로 받는다 (인자는 프로세스 목록에 보일 수 있음).
 * 서버와 같은 BCryptPasswordEncoder(기본 강도 10)로 만들고, 맞는지 한 번 더 확인한 뒤 해시만 출력.
 */
public class HashPassword {
	public static void main(String[] args) throws Exception {
		BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
		String password = in.readLine();
		if (password == null || password.isEmpty()) {
			System.err.println("비밀번호를 받지 못했습니다.");
			System.exit(1);
		}
		if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
			System.err.println("BCrypt는 72바이트(영문 72자, 한글 약 24자)까지만 씁니다. 더 짧게 정해 주세요.");
			System.exit(1);
		}
		BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
		String hash = encoder.encode(password);
		if (!encoder.matches(password, hash)) {
			System.err.println("해시 확인에 실패했습니다. 다시 실행해 주세요.");
			System.exit(1);
		}
		System.out.println(hash);
	}
}
