import Foundation
import Testing
@testable import MFPNavigation

@Suite struct DayTurnTests {
    @Test("[RN-ALI-CARDAPIO-028] espera até a meia-noite do aparelho, e nunca mais de um minuto") func wait() throws {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = try #require(TimeZone(identifier: "America/Sao_Paulo"))
        func at(_ hour: Int, _ minute: Int, _ second: Int) throws -> Date {
            try #require(calendar.date(from: DateComponents(year: 2026, month: 12, day: 12, hour: hour, minute: minute, second: second)))
        }
        #expect(DayTurnClock.wait(from: try at(16, 10, 0), in: calendar) == 60)
        let last = DayTurnClock.wait(from: try at(23, 59, 50), in: calendar)
        #expect(last > 10 && last < 10.1)
    }
}
