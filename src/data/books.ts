export interface Book {
	title: string;
	/** Comma-separated if more than one */
	author?: string;
	/** ISBN-10 or ISBN-13, used to fetch the cover from Open Library at build time */
	isbn?: string;
	/** Year I finished reading it: drives the year filter. Omit if unknown ("undated" filter) */
	year?: number;
	/** Reading it now: shown in the "currently reading" block, outside the year filter */
	reading?: boolean;
	/** Remote cover URL (e.g. from the book tracker export). Tried before Open Library */
	coverUrl?: string;
	/**
	 * Optional local cover, relative to `src/assets/books/` (e.g. `dune.webp`).
	 * Overrides the Open Library cover: use it when that one is missing or ugly.
	 */
	cover?: string;
}

/**
 * Books I've read (no comics). Order inside the same year is kept; years are sorted
 * newest first, undated books last. Covers are optimized at build time, tried in this
 * order: local `cover`, `coverUrl`, Open Library by ISBN; if all fail, a typographic
 * placeholder is shown. Remote hosts must be listed in `image.remotePatterns`.
 *
 * Example:
 *
 * {
 * 	title: 'Dune',
 * 	author: 'Frank Herbert',
 * 	isbn: '9780441172719',
 * 	year: 2026
 * }
 */
export const books: Book[] = [
	{
		title: 'Maschio bianco etero',
		author: 'John Niven',
		isbn: '9788806225131',
		reading: true,
		coverUrl: 'https://www.ibs.it/images/9788806225131_0_536_0_75.jpg'
	},
	{
		title: 'La città sotto l’ombra delle stelle',
		author: 'Francesca Tamburini',
		isbn: '9788822792396',
		year: 2026,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=Hwr-EQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70OnXpVvte1CZ1LbD48hyjQAyxyG4ry8Gokc4_rhrhDs3UGKpCHaN0jy_prveqVJ1gfljXcbzalN0q8IHvb5xeBwj8ex26OC1-PbdRR-9eKn5-bNsBb__31bofwSLKTiSsAdd8s&fife=w1000-h1000'
	},
	{
		title: 'Dungeon Crawler Carl 4 - Il varco degli dei selvaggi',
		author: 'Matt Dinniman',
		isbn: '9791281656703',
		year: 2026,
		coverUrl:
			'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1789504168l/259021854._SX98_.jpg'
	},
	{
		title: 'Piccole cose da nulla',
		author: 'Claire Keegan',
		isbn: '9788806251635',
		year: 2026,
		coverUrl: 'https://images.isbndb.com/covers/12656183485323.jpg'
	},
	{
		title: 'Terramare. Un mago di Terramare',
		author: 'Ursula K. Le Guin',
		isbn: '9788804789116',
		year: 2026,
		coverUrl: 'https://images.isbndb.com/covers/26116783485322.jpg'
	},
	{
		title: 'I nostri antenati',
		author: 'Italo Calvino',
		isbn: '9788804772910',
		year: 2026,
		coverUrl: 'https://images.isbndb.com/covers/25954723485322.jpg'
	},
	{
		title: 'Il Profumo',
		author: 'Patrick Süskind',
		isbn: '9788830433373',
		year: 2026,
		coverUrl: 'https://images.isbndb.com/covers/1701453485332.jpg'
	},
	{
		title: 'La Bustina di Lakitu: Sviluppatori, giochi e filosofia Nintendo',
		author: 'Alessandro Bacchetta',
		isbn: '9798277231807',
		year: 2026,
		cover: 'la-bustina-di-lakitu.jpg'
	},
	{
		title: 'Dungeon Crawler Carl III - Il Ricettario dell’Anarchico',
		author: 'Matt Dinniman',
		isbn: '9791281656604',
		year: 2026,
		coverUrl: 'https://www.ibs.it/images/9791281656604_0_536_0_75.jpg'
	},
	{
		title: 'Le vite di Narses',
		author: 'Fiore Manni, Michele Monteleone',
		isbn: '9791259678959',
		year: 2026,
		coverUrl: 'https://images.isbndb.com/covers/28034753486196.jpg'
	},
	{
		title: 'Isabella Nagg e il vaso di basilico',
		author: 'Oliver Darkshire',
		isbn: '9791281656314',
		year: 2026,
		coverUrl: 'https://images.isbndb.com/covers/23121983486204.jpg'
	},
	{
		title:
			"In una notte di temporale. Le sette storie dell'amicizia tra un lupo e una capretta. Ediz. a colori",
		author: 'Yuichi Kimura',
		isbn: '9788893813235',
		year: 2026,
		coverUrl: 'https://images.isbndb.com/covers/17612693485354.jpg'
	},
	{
		title: 'Storie di una band che non si è ancora sciolta',
		author: ',Eugenio in Via di gioia',
		isbn: '9788831822503',
		year: 2026,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=YkrKEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73PKzuaWqsE-R6-OxLWlc_XJeuvNSUxR3IB4N7gPeWRYljPY0ZVyi_6C8XmlDSkREgCMa5PwtCu8VodnNWf_mofPSZtu4p50YkLRnfCHLvO70LBxHBzHi2ZKbGrRDZ6yVKiP6Sx&fife=w1000-h1000'
	},
	{
		title: 'Padri nostri',
		isbn: '9788806269500',
		year: 2026,
		coverUrl:
			'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1773310839l/249595479._SX98_.jpg'
	},
	{
		title: 'Il giorno del giudizio - Dungeon Crawler Carl II',
		author: 'Matt Dinniman',
		isbn: '9791281656567',
		year: 2026,
		coverUrl:
			'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1774863208l/250409330._SX98_.jpg'
	},
	{
		title: 'Dungeon Crawler Carl',
		author: 'Matt Dinniman',
		isbn: '9780593820247',
		year: 2026,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=CuoCEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE712L-clzIfzwQlF6xE-rCVaZwG0FX3u5gDvKC1tjMFY_ygvRKWtzRFYULcNeUoxnxc1y1VT3Dasl3pC7YWZy97kuo34NbeM9K2CMVz9N2MXzuJp2gq3gnNug_lzxZOTGzyRuq1Y&fife=w1000-h1000'
	},
	{
		title: 'Il castello dei destini incrociati',
		author: 'Italo Calvino',
		isbn: '9788852027321',
		year: 2026,
		coverUrl:
			'https://books.google.com/books/content?id=rRKo-5oNMmYC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71124JnellOeDaVoDjfXNxk1tuoSWej4xJB2QaaTvJGhinRaD6FJuXRaMaPuzVLyOCQNYkmYgKllSYl23NAJK7e2IM3rXz8qCGB09FLOInLzI3B4LfclTJEARbea9l7euwGX7Dn&fife=w1000-h1000'
	},
	{
		title: 'Il passeggero',
		author: 'Cormac McCarthy',
		isbn: '9788806262679',
		year: 2026,
		coverUrl:
			'https://books.google.com/books/content?id=snHK0AEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71SDpIeSSVDbWmVoGc_XnHfE7hvJwQCM2XB5njuCMvcnfWWJBktTsYZ6-mre2fbPMs_lVPtjAGSOCRa5oJHvNmrpfYEwukfqmNVv2sH66pzdLy8PHHyJGjPCX2c4mYvZ5itMGAB&fife=w1000-h1000'
	},
	{
		title: "L'accademia di Lyonesse",
		author: 'Fiore Manni, Michele Monteleone',
		isbn: '9788858057339',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=eMmKEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70pDw5cHm_0vyGWtrFWs4xgCF1GEnNVNwAKK9IwGQH8QdcvSEPTD63ENaSe45h9v6MxNyWOPPYwT_qH0XY8EkL-J6sZXvMK7N-qlKAIgfMonOFDNAdUwGs9UJjSLn_BSz9Rf7Qp&fife=w1000-h1000'
	},
	{
		title: "Medioevo proibito: Tentazioni, peccati e penitenze nell'età di mezzo",
		author: 'Daniela Tedone',
		isbn: '9788831820745',
		year: 2025,
		coverUrl: 'https://www.ibs.it/images/9788831820745_0_536_0_75.jpg'
	},
	{
		title: 'Il castello di Otranto',
		author: 'Horace Walpole',
		isbn: '9788807902161',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=PTvJsgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70waX1BAQ20Gnb3jOvoiFdl9JW4eRivKgNqIXWYsif9g_4M0JvqcKQdt-vQZfxm_s6u1Ek04yg0r8pneDoQmfp2chc2hafd1SYDWVbTuyUw23TY-pwerD2g30LGXyuOlRjUfqiC&fife=w1000-h1000'
	},
	{
		title: 'La città oltre i confini del cielo',
		author: 'Francesca Tamburini',
		isbn: '9788822792372',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=H9ZzEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72AcbpWlx7VXn4Dxv7QQbRZ5MYgR-77cO2v4eCbSnjis2L2Ok0QOwcI3ZMEkGcvOAxBO-rZcZ0H2wd4OHWi2hzFMApiKJ9oCAlZxP5Asszs2O2aHny58Miv83n4to4vcMBNEKVS&fife=w1000-h1000'
	},
	{
		title: "L'ultimo cavaliere. La torre nera",
		author: 'Stephen King',
		isbn: '9788868360993',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=ARNFnwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70UZTeDxc7SHlogqEPLSmRaMPTMnoa8C9xzWKIR1CvJPByAjFnq3BzjKLVyOBFMQlNTTg8xWmH3840WlZgi63xl5NgGtmJUccQTF8c0Bqc7h36q8pW4jngvCrQfGBUsCC8El-6R&fife=w1000-h1000'
	},
	{
		title: 'Tre ciotole. Rituali per un anno di crisi',
		author: 'Michela Murgia',
		isbn: '9788804789062',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=QFPx0AEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70LxxQ1Hw9LBB8uB1yJLjrmqf0s0gxg3L5oVd96ykyD8WJRVsWG7MrAQTR2RIYSZCyPJ_DBuHfQYu7e4vAZG52V88hkKysf9aR8ohJIgcuO1WtlHdeFtiizZdzp0V-gvw5ON5Tv&fife=w1000-h1000'
	},
	{
		title: 'La Malacarne',
		author: 'Beatrice Salvioni',
		isbn: '9788858446263',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=j90eEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71CtbJFY5C-YB8JYuprON5rqn1X5ZDPMhidDc2V-BstEbTX310PifcjF1tbY_mWkVMQIHycLyKjdOe8cMuyvNezrr_425476CTbhvf3ANEmxbTqxyXqmrW_0GCRGnZBT6gfl8r9&fife=w1000-h1000'
	},
	{
		title: 'Persone normali',
		author: 'Sally Rooney',
		isbn: '9788806270476',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=k51x0QEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72ol3I-10dmyt0N3pg92L0C3wJQIt69yGUHNq7DOy8BJO3Sbl7v_xbIspawnJCbS92OdcXWC84NplnTbEe-lM5dWkIF1_jdC39zJ--BMH685lj6s_y0-qfItZ6nbk-luukd5U-I&fife=w1000-h1000'
	},
	{
		title: 'Lo specchio dell’alchimista',
		author: 'Alessandro Pietrantonio',
		isbn: '9791259709950',
		year: 2025,
		coverUrl: 'https://www.ibs.it/images/9791259709950_0_536_0_75.jpg'
	},
	{
		title: 'La malnata',
		author: 'Beatrice Salvioni',
		isbn: '9788806253240',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=97S5zwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73QO27E4ihtHVGyMr4CRdJRKDkMV7QWVcyCt3NfN8jqY3FabOxItJJGKDF48KNYk65zZDYYO7wrE2tZM1SfkOz_G_xfRwxTt8CbcqTWLXNAPBZSvNAk8FA3KMoXzlhD1tEdjDRS&fife=w1000-h1000'
	},
	{
		title: "L'orda del controvento",
		author: 'Alain Damasio',
		isbn: '9788804747673',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=X_2n0AEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE710qEUplLQY8EKQbLMwUyZ7gRi3OGmcGuYlxyEWxJYqVTHRnYleWDhxSVsTUrJwgPi6jHXfwDyChAk2cRCNISdlcy9r-idjt8g3A-2Y7eQvgEBIgYcTuf0myC9H-a5gfjiouLtd&fife=w1000-h1000'
	},
	{
		title: 'Fattoria degli animali',
		author: 'George Orwell',
		isbn: '9788807903793',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=VV4izgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71aaWtUdK8MUCtw8wT2eFC_FVWqu8UPJs5huA5BMEuoCY193LHfmSwBqZN1cPaOKeTN5jusbLJN7Nyp371SJ9QjPvZv15_9lqtzBYUFO12hcKtUJ6qgub9HA_otcC1RfHHEcXVz&fife=w1000-h1000'
	},
	{
		title: 'Dentro il grande gioco',
		author: 'Emilio Mola',
		isbn: '9788831818070',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=sANEEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE711sihpNhQwWnM0rg6Js5bNCOf_IIDW_M186yVIAxgviAv4zJd1srcfqu2QvVmNv4ChzlPpGqtOfJUsypOqZJD1_Q7z90Xj4UiQRwpGAJHU4ZcKG0XKoUkdKUASX97iFEpqaRS0&fife=w1000-h1000'
	},
	{
		title: 'Redwall',
		author: 'Brian Jacques',
		isbn: '9788835739630',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=6ZE9EQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72OHNTkm_5O0kQ1AcPGFpahdp2LLft36jLDT8tndiTCXTTk3QIS__WcSGOmjCGsJvf5rRJ3cd4vOTjgSfmANRvX8NzQ-dNLqQV6Bos0qDjpV93qkiY1hOOm7KmHknIv9xGOBkAT&fife=w1000-h1000'
	},
	{
		title: "Il cannocchiale d'ambra",
		author: 'Philip Pullman',
		isbn: '9788862563529',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=ngvMgp-vjW8C&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72v0itSxxFc9bvzsGkI9lFAuX19YYvIa0k-tIe0RkPe5S9D2MI4CdxF8zgm5ogTBWmqnCForCynSCsFSabkXD1MVithiA8jfH4_0YUlfL-7hdedVCxVSA7yggOGJIUd-qYMzxm9&fife=w1000-h1000'
	},
	{
		title: 'Racconti scritti da donne nude',
		author: 'Stefano Rapone',
		isbn: '9788817180153',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=qoTx0AEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72_nbAwrRt3gKUkxYOcXtib71Nsq_Z11F-SJ1ofLbDyBzDHdrC-HYgYlVwIS9qqRZSZTWuwISG_XH-o9gz_CYzikNaoGAPV8-wX13MTC8oXJX_RxPmYXgviJuB7EJTsOzFAJ_MY&fife=w1000-h1000'
	},
	{
		title: 'La casa sul mare celeste',
		author: 'Travis Klune',
		isbn: '9788804735144',
		year: 2025,
		coverUrl:
			'https://books.google.com/books/content?id=qFmNzgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE713hKFW5SHGxwZD6zOh563pLXrjXP9kVA0XIIBIPMA9hXBcfBqFB1B6jjYHUtH5MUvpQ25RJ5vE7VzHOToc8aBQsM_ekHp6nYE9RPxIYhH022cFlVsA9WoeLxF0T0jyJ_9HkFVI&fife=w1000-h1000'
	},
	{
		title: 'Il tempo delle volpi',
		author: 'Fiore Manni',
		isbn: '9788831816830',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=mNcjEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE711l5xbcq8wmAUIn8sXbibP_awShPNe_F_sJyjopsqC3p5Tya0WnFhi5PTNlOchjulGZidce2S_XkAr8Bcv6utioota7aCdowz-M19cQhxYZ3r9Z73dOaFaQpDVDuvmBMepTKgv&fife=w1000-h1000'
	},
	{
		title: 'Dottor Futuro',
		author: 'Philip K. Dick',
		isbn: '9788804768005',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/content?id=eAED0AEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70hrexmqSlr3kh8nPte_YfAnd3d329uk-it0-hEk7_ye0MiiwwUQvd_sTDKElPPUsnw0uFsBDb7U1-xB700Tguc9vR7rksLPj69QhDM_lxj-GRxHN1JKRIw_1giYsDpes8n8nR7&fife=w1000-h1000'
	},
	{
		title: 'Santa Maria',
		author: 'Francesco Muzzopappa',
		isbn: '9788828215431',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=G54bEQAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70aBY68FmvDzhaacxEIQJx1cz6jylZK3GXMrEEHia5YZLpiDHxgUjHKZ_3VXBvb9gibEmk-vbbDHPFlyiUF3P7iucTwsHbNPAwt9C_iVZxyNzh3NvmsfMX2KA18h3_2JDKK3JSN&fife=w1000-h1000'
	},
	{
		title: 'Qualcuno che ti ami in tutta la tua gloria devastata',
		author: 'Raphael Bob-Waksberg',
		isbn: '9788858436233',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=q3oqEAAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72YixMNv5V6C-e39DeOzm1Ih8FSZRg7bCC4noSb3z5vOsrLWHZOQBL_3bL3I0Kkd6JNwd17lsNHBvnXVrSG_mp-Vxd_mzgIq8NbKyT4IjDjdrY4e5hiQyJdPmeeVq6Yj4n9Axl7&fife=w1000-h1000'
	},
	{
		title: 'Tenera è la notte',
		author: 'Francis Scott Fitzgerald',
		isbn: '9788807901942',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/content?id=jyIArgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71noTpra9pd0Z5PedmY1sGKfw8Cit90VgqJKfdp5Q1w05WyhkLcxwzQFCJ9qcUApiJdYHsro1npU_Wskw3HCoh7eOKAU4Gvn8mcCqJtpOCRLV8e5IXFWutZNBeao1KvyIZGbUOa&fife=w1000-h1000'
	},
	{
		title: 'Lo Hobbit',
		author: 'John Ronald Reuel Tolkien',
		isbn: '9788845268342',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/content?id=Plr-ZwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72of86-Ro_gfV3gXZZprVQXd--Hmmn5gR7mh9y1GWbSmyT0vF_DRya-qqaGujW2tgaL-6mc9og1yxd512F5-flT-HbA3draxoydHQe7BBKRyKUZi35J_uBQQasLEDLFU29wlAEd&fife=w1000-h1000'
	},
	{
		title: 'La diga. Blackwater',
		author: 'Michael McDowell',
		isbn: '9791255020394',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/content?id=9MmjzwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70BY9NQWn-Qg1JYwoHW0RAZBtPQvuVJEEAtiXgQVRlPiQZuci-_1SZZ_JRCJ9qUEFgw8lYiasIUj-n_hBcG-tzwIpRIoCu-jIbisi_uMjDfR8bFY7u2hx8vjD4B8-LPf1ictVJf&fife=w1000-h1000'
	},
	{
		title: 'Harry Potter e i Doni della Morte',
		author: 'J.K. Rowling',
		isbn: '9781781102176',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/content?id=eRgXMjAl5MMC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72sBfXNo59h1jIgFKW9ZvRngEYNQoT_7Uvj-TYqGXT0isa-ecwKddmi3INcRD3jfzvQOXKOajMEYC0GtWmOeDxbHz-VrER4k-SIFAJGTeLG2OQhijSURwJLXQH2pxZOnqC-_69m&fife=w1000-h1000'
	},
	{
		title: 'Nelle terre estreme',
		author: 'Jon Krakauer',
		isbn: '9788867002825',
		year: 2024,
		coverUrl:
			'https://books.google.com/books/content?id=8zEgMQAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE703-67cD7jBKc-ed1vABRSrNrrYtHhgdPy_g0_NF6omdZCCyftEeZV7vKtZCwD6VkXWS9BT6ZRNmik8xCSnhQdCdtdwYsPvgtklffCdVlRO55VwT4YIPj-AZmQM2YlhgKQ7gjXU&fife=w1000-h1000'
	},
	{
		title: 'Il re delle volpi',
		author: 'Fiore Manni',
		isbn: '9788817174268',
		year: 2023,
		coverUrl:
			'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1696420565l/199278317._SX98_.jpg'
	},
	{
		title: 'Code the Classics Volume 1',
		author: 'David Crookes',
		isbn: '9781912047598',
		year: 2023,
		coverUrl:
			'https://books.google.com/books/content?id=vtjszAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72CEdOkRf9LZ_1oWdV4NcFhYmMsiqEA6_mNSBNYEa2TOC7daKe6z_CswIv8K9JLKj_2rCuuc6EIYT5irdiYD4qA5Ppd3DIPRaMdGyubLr_4PnAEYp186fCTpma7rNSjn1ptxos_&fife=w1000-h1000'
	},
	{
		title: 'Le notti bianche',
		author: 'Fëdor Dostoevskij',
		isbn: '9788858049761',
		year: 2023,
		coverUrl:
			'https://books.google.com/books/publisher/content?id=03_ZEAAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70qMDlqERVKmrE98PQ3v07JMLwXEzSP3HNghkuxpeejnmYvOTHo0Ny6feQcrp2eYVK6HCnJFj-HuCuAQu1lAqj4norwB2owLc7t02E8cFizu-SQ8O6B15YopPtezbnCV-jIsL7F&fife=w1000-h1000'
	},
	{
		title: 'A volte ritorno',
		author: 'John Niven',
		isbn: '9788806217297',
		coverUrl:
			'https://books.google.com/books/content?id=jne0mwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70t6qzqdrmq0t_N7vfHmwfiJwLmcd4TKdmIaehk4L74BB9n-nPCzieL_D9O9l2By0Jbjk7TxbJpiwA0EzsI05m7fM18P8cszJi-OwBweinYlPv_s5JThr61QjoYPnfFQh5ZAVlO&fife=w1000-h1000'
	},
	{
		title: 'American Gods',
		author: 'Neil Gaiman',
		isbn: '9788804672371',
		coverUrl:
			'https://books.google.com/books/content?id=K9GDvgAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70-4mfu2Aa1RHpnBh7A9ON27J7GkVXxY859kenamSmigJnWBnb-80BocuW8dz1lbHZXruZG1u88ImS-Q2xmwA6ntDUbq3OVMHDVc_48qmx3YkGExCXVwq1hdXI5q8pfYlczkuEe&fife=w1000-h1000'
	},
	{
		title: 'Angeli e demoni',
		author: 'Dan Brown',
		isbn: '9788804531678',
		coverUrl:
			'https://books.google.com/books/content?id=V7vo3JHmby8C&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72uph2wN4xFEn4uuPDkwE_clABPg4cLmh6MYNKsd6NraGa9HFXenjnGNGqNKCQU7SgkErSf0_MxzpSNpGw1koPz91DReVmSMmXrSNowdIa8aCSt9JLEINfWOfdPK4v05_2q7dCv&fife=w1000-h1000'
	},
	{
		title: 'Aulularia-Miles gloriosus',
		author: 'Titus Maccius Plautus',
		isbn: '9788804469292',
		coverUrl:
			'https://books.google.com/books/content?id=IyZgAAAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72W8sMCku2DEZnCAb0nFi1IhjSws9zvjuaizk_bXcDdwifnULpZwhzVplK-3OLgoIky0DWZAoYE1wGTR0Aasyg78jIF2fPx5Rx3FZ2N8EKc-fUVE2u_lPgW0uW6drPNKb55lL3j&fife=w1000-h1000'
	},
	{
		title: 'Bartleby lo scrivano',
		author: 'Herman Melville',
		isbn: '9788807820052',
		coverUrl:
			'https://books.google.com/books/content?id=5PRMgv0ar8sC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73Nc8SH9AymezScyogxBBrAaWKmZsBjEGuJsF6KUmNKhDs2xML6e3psmRcWOTYv95yU2z3_zK6jeFha8sWXVolXfAFMrbHV-Kca_5fetVlS2nwp5Y2PstYS6i3DwEs4oFJQ_5q1&fife=w1000-h1000'
	},
	{
		title: 'Bomba atomica',
		author: 'Roberto Mercadini',
		isbn: '9788817158213',
		coverUrl:
			'https://books.google.com/books/content?id=dIuzzgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72o-ySoNekg5ze5js1KP0mPPqrn32qkGnxR-AmpbrT456s61Cd_k4iANc7YiGMDTqpHwpsMTv1avmzbJEsWH6MtChk3GcBAPF9Jpl6tl1G2Io8W3-6pof6cYgHIM99rKALjDfP_&fife=w1000-h1000'
	},
	{
		title:
			'Contro natura. Dagli OGM al «bio», falsi allarmi e verità nascoste del cibo che portiamo in tavola',
		author: 'Dario Bressanini, Beatrice Mautino',
		isbn: '9788817088213',
		coverUrl:
			'https://books.google.com/books/content?id=6nIRkAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73aaiZlUiw73NZfEs09nt2P2bkdskFv5mOOvM5neR3b4YPX3BzzqcNXdOg0zTziIotMVb188Y8disyMq8GlHA7CJk4jY69EtMtuCuVdtoo23HqvGphEitt3dvWnLEdgIqLZ-vI9&fife=w1000-h1000'
	},
	{
		title: 'Dance dance dance',
		author: 'Haruki Murakami',
		isbn: '9788806216696',
		coverUrl:
			'https://books.google.com/books/content?id=KhmlmgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70npAXuZfWX-3YzmSaJMvs010aBGa21z9HtCBKBB5L4dHx3Kf8x3g3JfEMkA3jjE_rzESjkLB_8BUIDMl2rU4z5IZ2DUUZc9aSqzSWxPEWpOxCENee58iNrJ20Lcvr-GNMcM6UF&fife=w1000-h1000'
	},
	{
		title: 'Dente per dente',
		author: 'Francesco Muzzopappa',
		isbn: '9788893251358',
		coverUrl: 'https://www.ibs.it/images/9788893251358_0_536_0_75.jpg'
	},
	{
		title: 'Dirk Gently, agenzia investigativa olistica',
		author: 'Douglas Adams',
		isbn: '9788804700272',
		coverUrl:
			'https://books.google.com/books/content?id=tDNCtgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70g6bXq0aOpm0KxSDzK-O3mNC56h-g7hQbQM8FrElk5_dNJTiiyKKrnxu8IaZ5IvmXIRxOnx7jOZLlpIs3tFpjo-SSzR1pemqqET0OpLqGEzAjMe7eQW4xoRNaqn5dFPwlI98X5&fife=w1000-h1000'
	},
	{
		title: 'Fahrenheit 451',
		author: 'Ray Bradbury',
		isbn: '9788804487715',
		coverUrl:
			'https://books.google.com/books/content?id=t8oQQQAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73bWv9NWp2txKdcStJZXo8tX1-UNwBqr1Gm2ygK020xnnTlZot4XZ-lpVPyTx4qEu-M2nMIj8y3coI-rNqGtTdClMvbV3JP0ld5DXP73zfEmYUpf0nxpMZPzyJvX3vT5GHyGq3m&fife=w1000-h1000'
	},
	{
		title: 'Fausto e Furio. Solo zanne originali',
		author: 'Thomas Mazzantini',
		isbn: '9788832198386',
		coverUrl:
			'https://books.google.com/books/content?id=O0ObzQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73IhRM7n6T9nKn4fIRkJW6eUgjcnLjA-RhSbBxXmX6uKjvsPn2CPICjJms9KERoX6Q996spnP6NHblZRw4AVMSry8jjsWSpx9ARJGEtJJE_cpzD2DAibFIxWnBaEIXQpa0Z43bF&fife=w1000-h1000'
	},
	{
		title: 'Finché il caffè è caldo',
		author: '川口俊和',
		isbn: '9788811608769',
		coverUrl:
			'https://books.google.com/books/content?id=oShrzQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72GARntW5b5APuK3okGu3X3Fwv1EzPd_8CSR-Kpq3tKhHjlWX-eu0npzfc6Qufli-9blXWFpfIUf76SsvhlSEaUp6DnGwgoXT1V1zuymSKBjI0xR4fzKaZPSvMMBrPQldFEMT7Y&fife=w1000-h1000'
	},
	{
		title: 'Firmino',
		author: 'Sam Savage',
		isbn: '9788806192587',
		coverUrl:
			'https://books.google.com/books/content?id=m0L4KQAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71VeDWU5Wcia5uRrJTPJKJpEXQnjXQuGUQ5XlSqhfBFyGZX1OsBC96f6QEVlfNB2A7zdzHzCS9hVUI_2C41SJMc0uuXA44sICJ6xSCorkr2bkWJ-SZPDlBc_wuwM_wCgG93uHxg&fife=w1000-h1000'
	},
	{
		title: 'Guida galattica per gli autostoppisti. Il ciclo completo',
		author: 'Douglas Adams',
		isbn: '9788804666851',
		coverUrl:
			'https://books.google.com/books/content?id=1yK6DAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72LLZSpDzSjyvxYVbLgVFaCJqXv8IsheuHj7UJSRyvYsQt6Gtr3r-BmdtWJYmqJSXqErx9zVhDrPQh9KBPATUY7e6lBimvGbj7XLygm7-fhY7OIozkvU7GYyh_L_LePw3WgtGNS&fife=w1000-h1000'
	},
	{
		title: 'Harry Potter 01 e la pietra filosofale',
		author: 'J. K. Rowling',
		isbn: '9788831003384',
		coverUrl:
			'https://books.google.com/books/content?id=HdRNzQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70UHcaiT9wyAQQ6CgnPbj3x0pZCqzAa4doEpQn2nvyteCmJshEMsYHl951VYX9TQcx_8CRrEPyxbmmqJK_OlBXm66hWNMm9D59HVqTzdY0VeTOlFYKcNN_g5fvr7evUeEV0jDKL&fife=w1000-h1000'
	},
	{
		title: 'Harry Potter 06 e il principe mezzosangue',
		author: 'J. K. Rowling',
		isbn: '9788831003438',
		coverUrl:
			'https://books.google.com/books/content?id=xXNEzQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71N7eZhKFCUqXNN6xEpHKICkpzMKDyots8Prn9Ci8WhXkgO2XLMbY1NVMjjZE4d-aZpO3V2FjI9I41DnHzlSOnH_ZQ73s-5LUtWAn2u1f2U3Y-ebidp6hQIpd6XVqX4qowvwSL1&fife=w1000-h1000'
	},
	{
		title: 'Harry Potter e il Calice di Fuoco',
		author: 'J.K. Rowling',
		isbn: '9781781102145',
		coverUrl:
			'https://books.google.com/books/content?id=4dvptppOG8MC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71fJm3DcgdzUgp1xbDmzEd0BG6cuHU6SgPGp4078xJ4vJZ2wysTTgCKSSYfPzalgGBpxcriF0zie3sTJ6YmCpmTu1xhewsR6ybmkY9ZhG2gWjCzX-Sg1opksgPpPMot40KUbeO1&fife=w1000-h1000'
	},
	{
		title: 'Harry Potter e il Prigioniero di Azkaban',
		author: 'J.K. Rowling',
		isbn: '9781781102138',
		coverUrl:
			'https://books.google.com/books/content?id=QbIuW_sntocC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71TyYatGgb_IMp2FTu5V0hZGYv79HswavC8O0inBgTUGLvAj1d56MKXTXhyxuX9Ni9kXkRT7yhR43Ggn9BURSlMLmvasFKE2dxt3PI-qyOJEykGTp99nboym-2fQfLR8UbyJSXA&fife=w1000-h1000'
	},
	{
		title: "Harry Potter e l'Ordine della Fenice",
		author: 'J.K. Rowling',
		isbn: '9781781102152',
		coverUrl:
			'https://books.google.com/books/content?id=pUc1swouaGYC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72qWrUvsavE0BHyDz8-jrpLstIA-q-Qiquyr5O0DPud8iTryxTGedMIsaLp0eFIu4vxXy7BRMrcAycYygw2oRngtLIV070STSvlkRbNGy0P9_92CSVYNtEgiqcTjGecP9hCkiPQ&fife=w1000-h1000'
	},
	{
		title: 'Harry Potter e la camera dei segreti',
		author: 'J. K. Rowling',
		isbn: '9788867155965',
		coverUrl:
			'https://books.google.com/books/content?id=1tHGngEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70MdYv-i0HDCVtaoVk1NOUHtcLCnfK5Nw6tOAm8ZmrA0F869gNhvUTQyjDAlr0mAd6LvIPO-yuNE9IGJEbnGrD4cNd-p3XW6vF5FyPl4M0b8aQNBp4arqiYueWTvjuZdpeIQ4Ex&fife=w1000-h1000'
	},
	{
		title: 'Heidi',
		author: 'Francesco Muzzopappa',
		isbn: '9788893253802',
		coverUrl:
			'https://books.google.com/books/content?id=lDRRuAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE721cbeQuZ1bVoXbdiiJkZ1yJySxz4_JEi5q1Y4t2vsxSk9MZEMC_sATq53mf3HBVFpMrOD07Syo9Y8u9p_139st6zCG1iFZBosdnEGPvIipUtop5NevnVZZTIBek21Qps--JINJ&fife=w1000-h1000'
	},
	{
		title: 'I custodi della biblioteca',
		author: 'Glenn Cooper',
		isbn: '9788842920007',
		coverUrl:
			'https://books.google.com/books/content?id=kzVGLgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73e91jtgnl0UyjDLte8pQFieoMFZr3IUyStbad8TW9cQnwwli7cyakp93buxpabS3Wu2xuvqy7rveTtUH6SMoXhNPcbp18oHJXMNY3PdAre6fRhdsxCzejNVSyuOtExrre7HL0f&fife=w1000-h1000'
	},
	{
		title: 'Il codice da Vinci',
		author: 'Dan Brown',
		isbn: '9788804523413',
		coverUrl:
			'https://books.google.com/books/content?id=cXCxGzF9ghMC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE7379uGNNCqbsn_RvnlYVmjZqV3gJTWjovo4M_shcAbvKkLTJs3vvlzdJWlVU4iFTLDAe0i21wH22vskvthbWJaWvsmpBVenNj7KWODb7Y4uCmXpsCBtZMP1tjn3WAngM2-6W6xr&fife=w1000-h1000'
	},
	{
		title: 'Il guardiano degli innocenti',
		author: 'Andrzej Sapkowski',
		isbn: '9788842916598',
		coverUrl:
			'https://books.google.com/books/content?id=CwV7RAAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72vb36_WHHlw9rKAehcDWvI27ibZDt3KjpwkQtKcWarOkSkKW8FFii6NGWMUVjRFNQHPgVLz_Q0wLbtJB8wE5sc6CA4hA2RkCSD67cHV1eMRXBIPIMbWuvlfpPAQZTCfpqNoeUQ&fife=w1000-h1000'
	},
	{
		title: 'Il libro delle anime',
		author: 'Glenn Cooper',
		isbn: '9788842916604',
		coverUrl:
			'https://books.google.com/books/content?id=qdR3RAAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72Bvx2tzt0List1pXl7Z1JSVds9Mjg5lx1tRugWpnedXA8Wnf2I_Wau3EQezFm3m14wNB5pR9Uub2R4hDaPHvQPaPFksIXAdweEkGMgl3fB37YOXV1lTvyzFI3Yo79qACufAu0T&fife=w1000-h1000'
	},
	{
		title: "Il mago. I segreti di Nicholas Flamel, l'immortale",
		author: 'Michael Scott',
		isbn: '9788804614616',
		coverUrl:
			'https://books.google.com/books/content?id=Oyr-ygAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73tBbektOp3aWCg7Oa_JYXE8e7qU4jVk0Y1a37Y0qyzSPuRuHStVlmLxfWCcnKgWrGsaFsDY8-9cytNgLXhc0kFRj9DJpL5CjzsIGNfUzGY8gRBizZ5o3xCXH39Hw-0wXrxYGwz&fife=w1000-h1000'
	},
	{
		title:
			'Il metodo Bullet Journal. Tieni traccia del passato, ordina il presente, progetta il futuro',
		author: 'Ryder Carroll',
		isbn: '9788804725619',
		coverUrl:
			'https://books.google.com/books/content?id=PryUzQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73AFNBgH71KMq1MihV4zk_TiyjU_xvJYNtdeuqrJ00K7O1HslpAfDjcX_bbpNFG62HIcSgka7oJzLXXP4sjVjgVhZ7L8Ciy3ghNolCCH19skytsKEczfGWXa9HnPc68WmJF-tGn&fife=w1000-h1000'
	},
	{
		title: 'Il sangue degli elfi',
		author: 'Andrzej Sapkowski',
		isbn: '9788842916659',
		coverUrl:
			'https://books.google.com/books/content?id=bw8JywAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72IIzQjnuf4F57IqxaCY50pUCffSXuD10ZBv1L_SUCqt5PeaybXeqA35dip65XAmnmBzoDLcQgUb0WjVW7dsPu0teXosvzH0g20vs4Cpfl3rpYuoWtWGpyUPYIWlHAvBZmNOZH2&fife=w1000-h1000'
	},
	{
		title: 'Inferno',
		author: 'Dan Brown',
		isbn: '9788804631446',
		coverUrl:
			'https://books.google.com/books/content?id=ncbSAQAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71-gz2vPTuII6DW9saBqMdNDnlSnYWvP9UOelQIEafx809EnA7a0lJJJQ55rGDx2v1IOz6AZF-FQ0k1JeAphrESgZ0R1oNGpIWT1lGbtBRxHrUhidw_Bs2fWucnOrNispFVoj0m&fife=w1000-h1000'
	},
	{
		title: 'Jurassic park',
		author: 'Michael Crichton',
		isbn: '9788811685852',
		coverUrl:
			'https://books.google.com/books/content?id=rGVyRAAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73NZbgAf9QVo9FUe5WfP0NMhSb-3QMiOaU_AOdT3skKaYn92_da_eR6BO-O2ID6DQKjUv03BWf3wvTfJ2eK0XyAmB4WlskkVK-mvlNieEraHgbrItCuObWuSjr97N9EQoct8Cy6&fife=w1000-h1000'
	},
	{
		title: "L'alchimista. I segreti di Nicholas Flamel, l'immortale",
		author: 'Michael Scott',
		isbn: '9788804613268',
		coverUrl:
			'https://books.google.com/books/content?id=qlEDfAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71e0i2rILBnnYoG1nBPXEwV6kV_P7q-2ohUilVTkS7bKLPFspPIG1K6sYl_R7mI4Ay1883z42wlUKyca7BRDtJTCljRYAINFB7DWyqpLVqfEb0mG8dk3ImrGS-dLTSwIIhaTb0z&fife=w1000-h1000'
	},
	{
		title: "L'amico ritrovato",
		author: 'Fred Uhlman',
		isbn: '9788807810541',
		coverUrl:
			'https://books.google.com/books/content?id=O4VrI7V4jhQC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71sZ-YM0cyMS5h9B_E7Ux9WV3VTsMQ6N0YDR4u8vfi3G1-7nRVOJcFBTkK9GNWLFv2HxSuukKYX0is_rUS3LZ3BQAmRZbiGWsiE1JGU5vZwUAkaPqTnR21Cm06HbALuv2GG8B4a&fife=w1000-h1000'
	},
	{
		title: "L'anima della festa",
		author: 'Tea Hacic-Vlahovic',
		isbn: '9788860447289',
		coverUrl:
			'https://books.google.com/books/content?id=wwVizgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71IoT82PaziUWLwHw_eJc8RZM9hmgcdivVSuAwmwz80M7MDzhekEEqxyNfeFehfmcW3mZzrW7TU5wD6qlmd7q5hU8JBUWkKv8F_79YkAYhZUT_mBgjeoxJ-OSgLgorTTikhS-zp&fife=w1000-h1000'
	},
	{
		title: "L'importanza di chiamarsi Ernesto",
		author: 'Oscar Wilde',
		isbn: '9788817167499',
		coverUrl:
			'https://books.google.com/books/content?id=Ha0oAAAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71HKv8V-YT7L8auOdIPAfMSmY5D6ZxkJNACq7eiXd3QRMXlntExCrV9C6fvrPC5aMRU_RRBgZiVrX0dOjIE6HumdnUgwSjSnODdHm-lebCuOa2gevW6n4Vo_jZGdyNL-pzwsol7&fife=w1000-h1000'
	},
	{
		title: "L'incantatrice. I segreti di Nicholas Flamel, l'immortale",
		author: 'Michael Scott',
		isbn: '9788804618355',
		coverUrl:
			'https://books.google.com/books/content?id=y9jCMAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE724X6QPon9QRQSQ2-ZMeyk6-ZiPW0RdqBI6AZjSljrjmNNrX5qZVjkO4HtnHQ07JKjqnE8UMzBeXGKR2aesLjHAJ-tf_YTUEN_zix2ASFm5FTtmCEwBtg4Zp9cL6hir_NymmaBM&fife=w1000-h1000'
	},
	{
		title: "L'ombra del bastone",
		author: 'Mauro Corona',
		isbn: '9788804548577',
		coverUrl:
			'https://books.google.com/books/content?id=dj6iGL1Fx7IC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70LW5YspNSEJQhbZuaFxDU6RqmLzw--lCox7UXt-0B1_TDqfrXuRut1NzMSC6i4EAJGXIUGd0s56K5L2KQDawoXGk6qybqFXULX89_o-k8hkz05NtQ38SmWq99oQYwKUmedXSin&fife=w1000-h1000'
	},
	{
		title: 'La biblioteca dei morti',
		author: 'Glenn Cooper',
		isbn: '9788842916062',
		coverUrl:
			'https://books.google.com/books/content?id=M6SAPgAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71BVBhEh1V3pbHeSSGV-dFPVguzF2j9s-PS2b82EDKJh-sbCyQZ0gWBzTAWuumr4ioWrfGL3J8dGbdUIznONnBV4wX_J3Hmk4aBpCPa6Vtua9rFsMxtDmWK1R4i-l5LBo0cx2h0&fife=w1000-h1000'
	},
	{
		title: "La bussola d'oro",
		author: 'Philip Pullman',
		isbn: '9788850263943',
		coverUrl:
			'https://books.google.com/books/content?id=EN8-zwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72H4Jnqg4yfStAlpzfOkY5hHHMRgofuDDygMnYGGxdd9KB04Ppn5Iu4qnLWLHYaancW2hHFat0-G0SUPcpgloCBQ9uUF0HeM8qAe5IB1nDYdzP6WbEDSVWsmwKkbxXUvlHNvF0_&fife=w1000-h1000'
	},
	{
		title: 'La carrozza di Velestia',
		author: 'Demetrio Battaglia',
		isbn: '9788898266029',
		coverUrl:
			'https://books.google.com/books/publisher/content?id=bJ_PDwAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73EY9mIigfi2T-7HiFbmsF487jdBQjqX6O5ddWtT09nMcE9ydK-CEn5NdrPzUvurMw47ZzLBVwnagjPVkGTiO8EzlpgLxYapQwCOiuM14xa6Ctv_IfLtUl_qWw8syGbPlGf_qNI&fife=w1000-h1000'
	},
	{
		title: 'La congiura dei somari. Perché la scienza non può essere democratica',
		author: 'Roberto Burioni',
		isbn: '9788817099035',
		coverUrl:
			'https://books.google.com/books/content?id=sbswtAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73ZFOY0m_WuGtfDpoqu7fTkfuG8CUTVI0GWq34cOsCYA4WBxEi6Jf_WM4BVak_EJIewIEzZ9bhj2gyJkHEpnyh1FyUHsoE-wbo4WkQ8_mkgk9vuO7YwXe7H4dwt7g2E8O43JjgX&fife=w1000-h1000'
	},
	{
		title: 'La fine del mondo storto',
		author: 'Mauro Corona',
		isbn: '9788804603412',
		coverUrl:
			'https://books.google.com/books/content?id=HQJTCkiA1HYC&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE710hvil7fSL1oOt7PgVnADjtIaqjPHQD45dlB5bMjsnxFQpFqsTazCjZxPS-WZYrapuRGB5kMxb0GAjhziQeugHQHxZO06QhpMgtMIJdlSaxO1mXPft52CqkI2lr2Zy9My6tts2&fife=w1000-h1000'
	},
	{
		title: 'La lama sottile. Queste oscure materie. Nuova ediz.',
		author: 'Philip Pullman',
		isbn: '9788831002936',
		coverUrl:
			'https://books.google.com/books/content?id=73BSzQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70sMNe2NJdM0UhSel0RMtdGaAqcHQ9Qh2eoiOb1MV8AHs-0kDMaUFvIsSMKtqzocuo9P5QehxstJr61d9JFLXC4vjU7oj6Fz_pknZkUrnFE6bg-Cf467hCCqSISKY-y0v0hA6ZM&fife=w1000-h1000'
	},
	{
		title: 'La piena',
		author: 'Michael MCDowell',
		isbn: '9791255020653',
		coverUrl:
			'https://books.google.com/books/publisher/content?id=YV-mEAAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72SdtWd2qMe6PThkGTqST_8Y5d2y2_zBOLeknH3fRE2F_-l4C_JWOcbRDnpnlLGHHhiVR6OpLxMmKRQhgxeMdwzFkgDoSHgWs7fvLWYR49m-YV8kZfIa4zc2gL1_2kXogue8bCY&fife=w1000-h1000'
	},
	{
		title: 'La strada',
		author: 'Cormac McCarthy',
		isbn: '9788806219369',
		coverUrl:
			'https://books.google.com/books/content?id=tToGnwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73ALyJkNS8GynMPHmV9E6SXh59EWCnyrNmO5J3N0oXRXuEFiVUO2OH3IbmBZP3X-7uhzxyjLU0CRwFBB670HVn7yWSTkVCw1QXmitRS225iS7GzzpQvR9iwzPogBb87fc_oRAy2&fife=w1000-h1000'
	},
	{
		title: 'Le lettere di Groucho Marx',
		author: 'Groucho Marx',
		isbn: '9788845913013',
		coverUrl:
			'https://books.google.com/books/content?id=nv1YAAAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70U2q43snZymd4gyR6UBDfN1HDsmaEviD5phkGUXfni6Le8GNPXbOyZj2-figdSdzHNAuqTlBN5nWcJqUqVFt1DB6cIyvMtNAXSwkdevXgOdEG_t3kIeNMV2N9d-N9YiEuwIJ3C&fife=w1000-h1000'
	},
	{
		title: 'Lezioni americane',
		author: 'Italo Calvino',
		isbn: '9788804668374',
		coverUrl:
			'https://books.google.com/books/content?id=CYa5DAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70FShUHbIrHs7VTVCXfn0Or96XqDDJsNyh-l_nQ5ej9kFeEZIhJTFFqTr7N061BhihEe2aImX84RNv-ToGbJyAgcRP-K_5NgiwBDLz1XEXoG-Je4YsFF6K-X124beeEWMKVxpsZ&fife=w1000-h1000'
	},
	{
		title: 'Lingue Elfiche',
		author: 'Edouard J. Kloczko',
		isbn: '9788886755450',
		coverUrl: 'https://www.ibs.it/images/9788886755450_0_536_0_75.jpg'
	},
	{
		title: 'L’Avvocato dell’Atomo',
		author: 'Luca Romano',
		isbn: '9791259672735',
		coverUrl:
			'https://books.google.com/books/publisher/content?id=8h1sEAAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE720Ib4LaQ0GUdbjMH2phRVbtw_t2ulyv2B7YeB_rR0gth8xvHOP_55YUtp7cMwwg23BXIHDLYzKrFD7wQ4xZ1ym66qNEVssuuAKblFcP6GToLjXqN3p8ZijwZ-C-lwyz6GUxdfz&fife=w1000-h1000'
	},
	{
		title: 'Margherita Dolcevita',
		author: 'Stefano Benni',
		isbn: '9788858813256',
		coverUrl:
			'https://books.google.com/books/publisher/content?id=7YEfAgAAQBAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71xaHVnxBxZuaDDGPCFIfzcq9gv-DplNJg5aEAsW8YJ-lo8n0zVkiTB94JWNnFZy_dSIs9d7hC-WJwiJx05wAMUi6l7i_gfxJmsGVCCa23grErVFFo6m8SNycdfyL3oBx_D0hEV&fife=w1000-h1000'
	},
	{
		title: 'Millenovecentottantaquattro',
		author: 'George Orwell',
		isbn: '9788804668237',
		coverUrl:
			'https://books.google.com/books/content?id=-BXrDAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72CGKA0IsLmWrKPKv4Y2TWyVXDwKMFGfoVFO7e71GmhtitZmxU5uIrxSWkGKMsiK9LaMtzGLEbRGJW-cHj-TDDprJsPEK8QSfLLGn3ecx-UgQfQsZoUH0IbUJfRhT38h0MnucMV&fife=w1000-h1000'
	},
	{
		title: 'Nerd senza macchia',
		author: 'Daniele Daccò',
		isbn: '9788893901161',
		coverUrl:
			'https://books.google.com/books/content?id=1K9QvQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE730wFRFO6TyUF8v2t06oKy_AJlKA5q7YoGdmDWF2a1vSe3xpe8RYeOPAW01ZLDHLhJO87980lSkEYdQfxPJumyR3QlvCEWqZn33xbS2lP9h3G3PSTwf5rJ10mxn60u6xxVn4zBs&fife=w1000-h1000'
	},
	{
		title: 'Next',
		author: 'Michael Crichton',
		isbn: '9788811681052',
		coverUrl:
			'https://books.google.com/books/content?id=08hMLgAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72BB8pZ45WRWQUqPOxAxSYbmZyDJtmqpm_kmmSH1lBQ7T9Kiy3ebEJ5dFlrG_udzKLYmKr4Ixa2oH-7cN0RqxzWnr5C42JaMNlMwZ1YxNYkfF1V0N90btkoz2E56X8plWVDGowl&fife=w1000-h1000'
	},
	{
		title: 'Non è un paese per vecchi',
		author: 'Cormac McCarthy',
		isbn: '9788806188191',
		coverUrl:
			'https://books.google.com/books/content?id=Yne-PAAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71ukWqQvMUX66h9mDEtMPI-dlgNLrCmZmzyLgv3Ol0TGW9f6Zf13d-12ju-vJDtCRhd2JO09K6CkxkZy1x_S0e3aC01-gG57YiUOiJbC5gGVwzke-sH4l-Zw6gTEFw79NuRyiFr&fife=w1000-h1000'
	},
	{
		title: 'Per questo mi chiamo Giovanni',
		author: 'Luigi Garlando',
		isbn: '9788817024471',
		coverUrl: 'https://www.ibs.it/images/9788817024471_0_536_0_75.jpg'
	},
	{
		title: 'Preda',
		author: 'Michael Crichton',
		isbn: '9788811685807',
		coverUrl:
			'https://books.google.com/books/content?id=7wvyQwAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70efFAJ5tvwFeA29Kq0X7TPVlCiCqaTmxDbkAh8BhlSPtbyd1vmT-LRqpMBvC4CbYRJQMye66Rj3cbpYmX7o6Jd0qdsOkYfUFEVIZdNwrajnND1H_IhBraB0FyFC1tGqLFssX_E&fife=w1000-h1000'
	},
	{
		title: 'Punto critico',
		author: 'Michael Crichton',
		isbn: '9788811681090',
		coverUrl:
			'https://books.google.com/books/content?id=dulmMwAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70lRmipArjkIgqNFy5SmMZGgPtGmIYnSWiz6aqkSLR1Fwt_dDbHTEQv75LViTX1A7wiZr76uPVPSzEl8NZ3A1BXtGotu-PGQU5rCrE8xOZiuLCZvHTJh-XaI09M6GA3_7j8RF5_&fife=w1000-h1000'
	},
	{
		title: 'Ready player one',
		author: 'Ernest Cline',
		isbn: '9788804741831',
		coverUrl:
			'https://books.google.com/books/content?id=YbeNzgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72o4obC9EV7ez-5IoqNldkEOuypo5m2SS6YAoNJapAXS-kTA_1FwfjW0NHJrlFCNfgDv_3I2u8FiG_Tk2MnBOvT2quDvFq9d0xscMJ4F7A2UQVlFgsFS15b5OTXGo8JnHxOTkzw&fife=w1000-h1000'
	},
	{
		title: 'Saggio erotico sulla fine del mondo. La commedia brutta del disastro ambientale',
		author: 'Barbascura X.',
		isbn: '9788804731177',
		coverUrl:
			'https://books.google.com/books/content?id=MSCAzgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE73kvb_wdN-kwdeJ-gVzdNubReOSfMhSJkfUQNKjAvPla7RE4Xqhn4CbWk_7WenTSTx8-H2uehu4P4_iqxSyZWmzfCwlT43FJk0lCRKUv4NH14hdA6Tb0wHJEhA96YLY-eRv3lG0&fife=w1000-h1000'
	},
	{
		title: 'Sarò breve',
		author: 'Francesco Muzzopappa',
		isbn: '9791259671332',
		coverUrl:
			'https://books.google.com/books/content?id=-Fk6zwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71eE5cpTGoyL1nD61ELMJY-5g6tfNXg7B8U1ULnzuX79cteW7iGIPZblOw1lM5QmRPgxKNPgIDfmyrag7hw-THKz3_1PWA7aLWMZB-9sq69hqfZIBFuyyTjA4b8YjLtyg1m2Xxk&fife=w1000-h1000'
	},
	{
		title: 'Satiricon',
		author: 'Petronius Arbiter',
		isbn: '9788804353928',
		coverUrl: 'https://www.ibs.it/images/9788804353928_0_536_0_75.jpg'
	},
	{
		title: 'Signori bambini',
		author: 'Daniel Pennac',
		isbn: '9788807880803',
		coverUrl:
			'https://books.google.com/books/content?id=0ZNVNAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72DoZTGcF5dUocA1WOYSn7RcVfakFNvN0t75nzByfUVeioOTUncOynrbKU6ELYMciJi_UoIj_v34fupxZM7YZWVZ6NxWJ1LzdG77L3EPYGBcCaowKQCIbVo87Jv5lyfvx3Dx4IZ&fife=w1000-h1000'
	},
	{
		title: 'Stardust',
		author: 'Neil Gaiman',
		isbn: '9788804547105',
		coverUrl:
			'https://books.google.com/books/content?id=tLeRPwAACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70ddTLmEPmTGG3jjUl7RPAVcm8aQ1mdVYeJixB33Su2C0yqp1hzdO7FWmliZZ3wurPh6tEM66NrEmUdq-LbWEfeXapAsjvYdDlWcFbaivSoi9NIDWRBJcLl5NWnybr_omNu-avh&fife=w1000-h1000'
	},
	{
		title: 'Storia di due anime',
		author: 'Alex Landragin',
		isbn: '9788842932581',
		coverUrl:
			'https://books.google.com/books/content?id=XSPazQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE71VMYn1DZkn80PyIP6FwwmY5B1g53Yq42Y3f6-45jd9vJxajiCcMj4kCYSWdYDvm4_e66qwS_lCA8CgSH24JZTWXdDobYpqsz0qDtfcUvVUeSx3ZSgdck0xsQ64ShSXMXo7sUqX&fife=w1000-h1000'
	},
	{
		title:
			"Thank you for playing! 1983-1999. Storie, trionfi e drammi dall'età d'oro dei videogiochi",
		author: 'Claudio «Doctor Game» Palazzolo',
		isbn: '9788882484767',
		coverUrl:
			'https://books.google.com/books/content?id=EgKkzgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE710OM-07UstABRQUKUvs3iw4PKqFHCRklQqBkYgt8AId-8hSS1C7ZjZtL6n6YgKtE_kYdW7IRxpmkSz4-1V4a0MslAaBHZ7OfMox6cjaf7xyKJSl0PoLUqsIAoDTUQndyz-bPGk&fife=w1000-h1000'
	},
	{
		title: 'The Great Gatsby',
		author: 'F. Scott Fitzgerald',
		isbn: '9789898939470',
		coverUrl:
			'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1621260448l/58077592._SX98_.jpg'
	},
	{
		title: 'Un uomo a pezzi',
		author: 'Francesco Muzzopappa',
		isbn: '9788893257220',
		coverUrl:
			'https://books.google.com/books/content?id=HOnAzQEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE720F9CGtGAHIOWztHMMs2T8d9zWtORk3G9kaHNMnYZOwiANHM2StQoNWX04xqSMNR_I9jOYvX17rknIt2JXZQQ8IEkppTtEzfotuEO3Vs7XNSfGQcY5Saz5zmJ-0ZdGVzgEOYxF&fife=w1000-h1000'
	},
	{
		title: 'Una posizione scomoda',
		author: 'Francesco Muzzopappa',
		isbn: '9788864118130',
		coverUrl:
			'https://books.google.com/books/content?id=XmbaMgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72e4L54KxpHDbuq01_AVcDVNLIKyMXCJ6_DZaOMfoybZuTULzPVf1pqJ2Zk0AkF_Pu_w9VwpTU9pvodp_hwMxAPdEL_JkPNlbxV22wsjMHtGzLF1JoDD03DoOFJh3YaUhL1VbQX&fife=w1000-h1000'
	},
	{
		title: 'Uomini e topi',
		author: 'John Steinbeck',
		isbn: '9788845268427',
		coverUrl:
			'https://books.google.com/books/content?id=eFtXtAEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE727djFYzWYchEwqDz99ZrFAIxfcuhaFWyIDSQQCyapyfJhz1vaEwCepgQ2LdYtbuiIcREoXH70AwAxjYfm6bb00fKPpe-jR0DhO7YSOZMkErf_cSScxtWJfs1qh2bNuiAQYBhrS&fife=w1000-h1000'
	},
	{
		title: 'Vajont: quelli del dopo',
		author: 'Mauro Corona',
		isbn: '9788804718840',
		coverUrl:
			'https://books.google.com/books/content?id=De29xwEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE72ae-mV0eMsOoqS1tlRIeyYmLBOcgQMxqo5JhlKG5WcZkvl9ZepobzAj6Zpnd5CGsgkw0edf6exGLUZk3IfmYmmJGVuKBexScr22cqQxaGrvLVP9K8kHdBJWgI3AyijIchbI3jO&fife=w1000-h1000'
	},
	{
		title: 'Ya',
		author: 'Roberto Recchioni',
		isbn: '9788804658016',
		coverUrl:
			'https://books.google.com/books/content?id=ixDYsgEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE736lvepYl6d_P85qwXyAHd50Q6giihCFafAOo03YoIRWrUDlUSgKDIrErHthUr1ipivs6GdugIMLGAjaupsr9q1q9hISVzX-k0KuaFpr7q6WHJExlR7oPEu-pt5s8C-iUgsd425&fife=w1000-h1000'
	},
	{
		title: 'Zelda. Dietro la leggenda',
		author: 'Silvia Fernández',
		isbn: '9788863554878',
		coverUrl:
			'https://books.google.com/books/content?id=VhfYywEACAAJ&printsec=frontcover&img=1&zoom=1&imgtk=AFLRE70zO_WxA1iB2HSwrSQTkumani9DUrSO1Ara9zl9ycjptt4B-9NeQTPb4nPWJrnAhk7Rr1OgN0v-fXw2hLUeEBwTikrnXY-XzmNUbB18wF3rs339MN5Don3UbQjJeh9eo3mHSdiU&fife=w1000-h1000'
	}
];
